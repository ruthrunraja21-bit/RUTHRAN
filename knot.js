// Sweep a polished tube along a trefoil, using its moving orthogonal frame.
const {sin,cos,PI,hypot,random}=Math, tau=PI*2
const unit=v=>{const length=hypot(...v);return v.map(x=>x/length)}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const path=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.36*sin(3*t)]
const rings=200,sides=38,mesh=[]
for(let i=0;i<rings;i++){
  const t=tau*i/rings,p=path(t),d=unit(path(t+.001).map((x,k)=>x-p[k]))
  const u=unit(cross(d,[0,0,1])),v=cross(d,u)
  for(let j=0;j<sides;j++){
    const a=tau*j/sides,n=u.map((x,k)=>x*cos(a)+v[k]*sin(a))
    mesh.push([...p.map((x,k)=>x+.78*n[k]),...n])
  }
}
function rotation(yaw,pitch){
  const c=cos(yaw),s=sin(yaw),h=cos(pitch),g=sin(pitch)
  return (x,y,z)=>[x*c+z*s,y*h-(z*c-x*s)*g,y*g+(z*c-x*s)*h]
}
const hero=document.querySelector('figure canvas'),ctx=hero.getContext('2d')
function polygon(context,list,fill,stroke){
  context.beginPath()
  for(const point of list)context.lineTo(point[0],point[1])
  context.closePath()
  context.fillStyle=fill;context.fill()
  context.strokeStyle=stroke;context.stroke()
}
let yaw=.19,pitch=-.25,drag=false,time=0
function sculpture(){
  ctx.clearRect(0,0,900,900)
  const rotate=rotation(yaw+.55*sin(time*.42),pitch+.24*sin(time*.6))
  const points=mesh.map(([x,y,z,a,b,c])=>{
    const [X,Y,Z]=rotate(x,y,z),scale=1470/(14-Z)
    const [l,m,n]=rotate(a,b,c)
    return [450+X*scale,458+Y*scale+12*sin(time),Z,l,m,n]
  })
  const faces=[]
  for(let i=0;i<points.length;i++){
    const j=i%sides===sides-1?i-sides+1:i+1
    const a=points[i],b=points[j],c=points[(j+sides)%points.length],d=points[(i+sides)%points.length]
    if(a[5]<-.38)continue
    faces.push([a,b,c,d,(a[2]+c[2])/2])
  }
  faces.sort((a,b)=>a[4]-b[4])
  ctx.lineWidth=1.15
  for(const [a,b,c,d,z] of faces){
    const x=(a[3]+c[3])/2,y=(a[4]+c[4])/2,n=(a[5]+c[5])/2
    const band=Math.abs(y+.34*x+.13*sin(4*x)+.38)
    const light=Math.exp(-band*band*22),rim=(1-Math.abs(n))**3
    const gloss=150*Math.exp(-band*band*650)+95*Math.exp(-900*(x-.66)**2)
    const red=(36+188*light+205*rim+117*Math.max(0,x)+80*Math.max(0,-y))*(.87+.077*z)
    const color='rgb('+Math.round(red+gloss)+','+Math.round(gloss+red*.035)+','+Math.round(gloss+red*.087)+')'
    polygon(ctx,[a,b,c,d],color,color)
  }
}
const field=document.createElement('canvas')
field.id='field';field.setAttribute('aria-hidden','true');document.body.prepend(field)
const sky=field.getContext('2d')
const dust=Array.from({length:480},()=>[random(),random(),random()])
function backdrop(){
  const w=innerWidth,h=innerHeight
  if(field.width!==w||field.height!==h){field.width=w;field.height=h}
  sky.clearRect(0,0,w,h)
  for(const [a,b,z] of dust){
    const x=(a*w+time*5*z)%w,y=((b*h-(scrollY*.28+time*14)*z)%h+h)%h
    sky.fillStyle='rgba(255,42,58,'+z*.78+')';sky.fillRect(x,y,z*2,z*2)
  }
  sky.lineWidth=.8
  for(let i=0;i<20;i++){
    sky.beginPath()
    for(let x=0;x<=w+15;x+=15){
      const v=x/w*5+time*.32+scrollY*.001
      sky.lineTo(x,h*(.82+.095*sin(v+i*.055)+i*.009+.06*cos(v*1.7)))
    }
    sky.strokeStyle='rgba(255,25,45,'+(.08+i*.006)+')';sky.stroke()
  }
}
// Each visible section has its own rotating crystal.
const miniatures=[...document.querySelectorAll('article,.offers>div,.bio>div:last-child,#certifications,#contact>div')].map((parent,i)=>{
  const el=document.createElement('canvas')
  el.width=el.height=320;el.className='mini';el.setAttribute('aria-hidden','true')
  parent.prepend(el)
  const count=3+i%5,vertices=[[0,-1.15,0],[0,1.15,0]]
  for(let k=0;k<count;k++)vertices.push([cos(k*tau/count),0,sin(k*tau/count)])
  return ()=>{
    const rect=el.getBoundingClientRect()
    if(!rect.width||rect.bottom<0||rect.top>innerHeight)return
    const pen=el.getContext('2d'),rotate=rotation(time*.65+i,.52*sin(time+i))
    pen.clearRect(0,0,320,320);pen.lineWidth=2
    const projected=vertices.map(v=>{
      const [x,y,z]=rotate(...v),s=440/(5-z)
      return [160+x*s,160+y*s+9*sin(time+i),z]
    })
    const faces=[]
    for(let k=0;k<count;k++)for(let pole=0;pole<2;pole++){
      const f=[projected[pole],projected[2+k],projected[2+(k+1)%count]]
      faces.push([f,f.reduce((sum,p)=>sum+p[2],0)])
    }
    for(const [f,z] of faces.sort((a,b)=>a[1]-b[1]))polygon(pen,f,'rgba('+Math.round(85+z*72)+',4,22,.72)','#ff4153')
  }
})
const motion=document.querySelector('#motion')
let active=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,dirty=true
function label(){motion.setAttribute('aria-label',active?'Pause motion':'Play motion');motion.title=motion.getAttribute('aria-label')}
motion.onclick=()=>{active=!active;label()}
label()
hero.onpointerdown=e=>{hero.setPointerCapture(e.pointerId);drag=true}
hero.onlostpointercapture=()=>drag=false
hero.onpointermove=e=>{if(drag){yaw+=e.movementX*.01;pitch+=e.movementY*.01;dirty=true}}
for(const el of document.querySelectorAll('article,.offers>div,#feed,form')){
  el.onpointermove=e=>{
    if(!active||e.pointerType!=='mouse')return
    const r=el.getBoundingClientRect()
    el.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*7+'deg')
    el.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg')
  }
  el.onpointerleave=()=>{el.style.removeProperty('--rx');el.style.removeProperty('--ry')}
}
for(const event of ['resize','scroll','click'])addEventListener(event,()=>dirty=true,{passive:true})
function frame(now){
  if((active||dirty)&&now-last>32){
    if(active&&!drag)time+=Math.min(now-last,80)/1000
    last=now;dirty=false
    backdrop()
    if(hero.getBoundingClientRect().bottom>0)sculpture()
    miniatures.forEach(draw=>draw())
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
