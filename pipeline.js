const motion=document.querySelector('#motion')
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
function updateMotion(){
  document.body.classList.toggle('paused',!running)
  motion.title=running?'Pause motion':'Play motion'
  motion.setAttribute('aria-label',motion.title)
}
motion.onclick=()=>{running=!running;updateMotion()}
updateMotion()

// Animated input and output streams around the portrait.
const art=document.querySelector('figure')
const streams=Array.from({length:16},(_,i)=>{
  const offset=i*12
  const d='M-70 '+(350+offset)+' H90 Q120 '+(350+offset)+' 154 '+(316+offset)+' L395 '+(75+offset)+' Q420 '+(50+offset)+' 452 '+(50+offset)+' H840'
  return '<path d="'+d+'"/><path class="packet" style="animation-delay:-'+(i*1.37)+'s" d="'+d+'"/>'
})
art.insertAdjacentHTML('afterbegin','<svg class="streams" aria-hidden="true" viewBox="0 0 700 600">'+streams.join('')+'</svg>')

// Layered isometric pipeline icons.
const icons=[
  '<path d="M10 16V46A22 9 0 0 0 54 46V16Z"/><ellipse cx="32" cy="16" rx="22" ry="9"/><path d="M10 26a22 9 0 0 0 44 0M10 36a22 9 0 0 0 44 0" fill="none"/>',
  [0,11,22].reverse().map(y=>'<path transform="translate(0 '+y+')" d="M4 18 32 4 60 18 32 32Z"/>').join(''),
  '<path d="M6 19 32 6 58 19V46L32 59 6 46Z"/><path d="M6 19 32 32 58 19M32 32V59M6 32 32 45 58 32" fill="none"/>',
  [0,1,2].map(i=>'<path transform="translate('+(i*17)+' 0)" d="M6 50 V'+(37-i*13)+'l6 -3 6 3V50l-6 3Z"/>').join('')
]
document.querySelectorAll('.flow div,article,.offers>div').forEach((el,i)=>{
  el.insertAdjacentHTML('afterbegin','<svg class="node" aria-hidden="true" viewBox="0 0 64 64">'+icons[i%4]+'</svg>')
  el.onpointermove=e=>{
    if(!running||e.pointerType!=='mouse')return
    const r=el.getBoundingClientRect()
    el.style.transform='perspective(900px) rotateX('+((.5-(e.clientY-r.top)/r.height)*6)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*7)+'deg)'
  }
  el.onpointerleave=()=>el.style.transform=''
})

// Perspective projection. Separate layers let packets pass behind the portrait.
const layers=[-1,1].map(side=>{
  const layer=document.createElement('canvas')
  layer.width=layer.height=1080
  layer.className='orbit'
  layer.setAttribute('aria-hidden','true')
  if(side<0)art.querySelector('img').before(layer)
  else art.append(layer)
  return layer.getContext('2d')
})
const {sin,cos,PI}=Math
const corners=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1])
const surfaces=[[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]]
let clock=0,lastTick=0,tilt=0,aim=0,visible=true
function project(x,y,z){
  const scale=1450/(1450-z)
  return [540+x*scale,540+y*scale,z]
}
function packet(p,size,angle,hue){
  const pen=layers[Number(p[2]>0)]
  const points=corners.map(([a,b,c])=>{
    const x=a*cos(angle)-c*sin(angle),z=c*cos(angle)+a*sin(angle)
    return project(p[0]+size*x,p[1]+size*(b*.84-z*.54),p[2]+size*(b*.54+z*.84))
  })
  const sorted=surfaces.map(f=>f.map(i=>points[i])).sort((a,b)=>a[0][2]+a[2][2]-b[0][2]-b[2][2])
  pen.lineWidth=1.7
  pen.strokeStyle='hsl('+hue+' 97% 83%)'
  sorted.slice(3).forEach((face,index)=>{
    pen.beginPath()
    for(const [x,y] of face)pen.lineTo(x,y)
    pen.closePath()
    pen.fillStyle='hsl('+hue+' 93% '+[28,43,65][index]+'%)'
    pen.fill();pen.stroke()
  })
}
function render(){
  layers.forEach(pen=>pen.clearRect(0,0,1080,1080))
  for(let line=0;line<3;line++){
    const hue=188+line*24, r=432+line*17
    function position(t){
      const x=r*cos(t),z=237*sin(t)
      return [x,148+z*.54-x*(.24+tilt)+line*10,z]
    }
    for(let half=0;half<2;half++){
      const pen=layers[1-half]
      pen.beginPath()
      for(let j=0;j<=100;j++){
        const [x,y]=project(...position(PI*(half+j/100)))
        pen.lineTo(x,y)
      }
      pen.lineWidth=line===0?2.8:1.5
      pen.strokeStyle='hsla('+hue+',98%,70%,.7)'
      pen.stroke()
    }
    for(let j=0;j<8;j++){
      const angle=clock*(.35+.04*line)+j*PI/4+line*1.2
      const p=position(angle)
      if(j%4===0)packet(p,14+line*2,angle*3,hue)
      else{
        const pen=layers[Number(p[2]>0)]
        const [x,y]=project(...p)
        pen.shadowBlur=16;pen.shadowColor='#58eeff';pen.fillStyle='#b8faff'
        pen.beginPath();pen.arc(x,y,4,0,2*PI);pen.fill();pen.shadowBlur=0
      }
    }
  }
  for(let i=0;i<3;i++){
    packet([[355,-210,25],[-362,-75,110],[-277,-316,-70]][i],24+6*sin(clock+i),clock*.6+i,190+i*23)
  }
}
art.onpointermove=e=>{aim=(e.clientY-art.getBoundingClientRect().top)/art.clientHeight*.32-.16}
art.onpointerleave=()=>aim=0
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(art)
function tick(now){
  if(now-lastTick>32){
    if(running&&visible){
      clock+=Math.min(now-lastTick,70)/1000
      tilt+=(aim-tilt)*.09
      render()
    }
    lastTick=now
  }
  requestAnimationFrame(tick)
}
render();requestAnimationFrame(tick)

const stages=document.querySelectorAll('.flow>div')
const notes=[
  'Extract · Collect raw records from spreadsheets and databases, then check for missing fields.',
  'Transform · Use Python and Pandas to remove duplicates, standardize dates and validate values.',
  'Load · Write clean records to SQL tables and compare row counts with the source.',
  'Visualize · Connect Power BI to the prepared tables to explore trends and key metrics.'
]
const note=document.createElement('p')
note.className='note'
note.setAttribute('aria-live','polite')
note.textContent='Select a pipeline stage to explore the workflow.'
document.querySelector('.flow').after(note)
stages.forEach((stage,i)=>{
  stage.setAttribute('role','button')
  stage.tabIndex=0
  stage.setAttribute('aria-pressed','false')
  stage.onclick=()=>{
    stages.forEach(s=>s.setAttribute('aria-pressed',s===stage))
    note.textContent=notes[i]
  }
  stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stage.click()}}
})

// A single continuous pipeline in document space, projected into the viewport.
;(()=>{
  const scene=document.createElement('canvas')
  scene.id='network'
  scene.setAttribute('aria-hidden','true')
  document.body.prepend(scene)
  const pen=scene.getContext('2d')
  const ring=document.createElement('div')
  ring.id='tracker'
  ring.setAttribute('aria-hidden','true')
  document.body.append(ring)
  let w,h,scale,paths=[],t=0,last=0,x=0,y=0,dx=0,dy=0,repaint=true
  let mouseX=-100,mouseY=-100,followX=-100,followY=-100
  const sections=[...document.querySelectorAll('.work,footer')]
  function layout(){
    w=document.documentElement.clientWidth;h=innerHeight
    scale=Math.min(devicePixelRatio,1.6)
    scene.width=w*scale;scene.height=h*scale
    pen.setTransform(scale,0,0,scale,0,0)
    const margin=(w-document.body.clientWidth)/2
    const narrow=w<800
    const left=margin*.46,right=w-left
    const route=[[-60,-55,-20],[left,75,0]]
    let side=left
    for(const section of sections){
      const top=section.getBoundingClientRect().top+scrollY
      route.push([side,top-62,20],[side,top,-25])
      side=w-side
      route.push([side,top,45],[side,top+62,5])
    }
    route.push([side,document.documentElement.scrollHeight+70,0])
    // Round every elbow using quadratic segments and resample by distance.
    const curve=[route[0]]
    for(let i=1;i<route.length-1;i++){
      const p=route[i]
      const a=p.map((v,k)=>v+Math.max(-48,Math.min(48,(route[i-1][k]-v)*.45)))
      const b=p.map((v,k)=>v+Math.max(-48,Math.min(48,(route[i+1][k]-v)*.45)))
      for(let j=0;j<=10;j++){
        const f=j/10
        curve.push(p.map((v,k)=>a[k]*(1-f)**2+2*v*f*(1-f)+b[k]*f*f))
      }
    }
    curve.push(route.at(-1))
    paths=[]
    let length=0
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],b=curve[i],d=Math.hypot(...a.map((v,k)=>v-b[k]))
      const count=Math.ceil(d/14)
      for(let j=0;j<count;j++){
        const f=j/count,dist=length+d*f
        const [u,v,z]=a.map((n,k)=>n+(b[k]-n)*f)
        paths.push([u,v,z+26*sin(dist/124),dist])
      }
      length+=d
    }
    repaint=true
  }
  new ResizeObserver(layout).observe(document.body)
  addEventListener('resize',layout)
  addEventListener('scroll',()=>repaint=true,{passive:true})
  layout()
  function point([u,v,z,d]){
    const depth=z+12*cos(d/125+t*.5)
    const perspective=1+depth/3600
    return [(u-w/2)*perspective+w/2+x*depth*.17,v-scrollY+y*depth*.18,d,depth]
  }
  function line(a,b,r,paint){
    pen.beginPath();pen.moveTo(a[0],a[1]);pen.lineTo(b[0],b[1])
    pen.lineWidth=r;pen.strokeStyle=paint;pen.stroke()
  }
  function draw(){
    pen.clearRect(0,0,w,h)
    const size=Math.min(17,w*.016)
    const visible=paths.filter(p=>p[1]>scrollY-100&&p[1]<scrollY+h+100).map(point)
    pen.lineCap='round'
    for(let i=1;i<visible.length;i++){
      const a=visible[i-1],b=visible[i]
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      const r=size*(1+b[3]/260)*.5
      const nx=sin(angle)*r,ny=-cos(angle)*r
      const shade=pen.createLinearGradient(a[0]-nx,a[1]-ny,a[0]+nx,a[1]+ny)
      const hue=211+28*sin(a[2]/440+t*.24)
      for(const [offset,light] of [[0,46],[.1,14],[.34,26],[.55,12],[.75,43],[.84,68],[1,23]])shade.addColorStop(offset,'hsl('+hue+' 72% '+light+'%)')
      line(a,b,r*2,shade)
    }
    for(let i=1;i<visible.length;i++){
      const a=visible[i-1],b=visible[i],r=size*(1+b[3]/260)
      const phase=((t*154-a[2])%292+292)%292
      if(phase<98){
        pen.shadowBlur=13;pen.shadowColor='#36dfff'
        line(a,b,r*.34,'rgba(115,244,255,'+(1-phase/98)+')')
        if(phase<15)line(a,b,r*.23,'#edffff')
        pen.shadowBlur=0
      }
      if(Math.floor(a[2]/245)!==Math.floor(b[2]/245)){
        pen.save();pen.translate(...b.slice(0,2));pen.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
        pen.fillStyle='#152947';pen.strokeStyle='#598bcb';pen.lineWidth=1
        pen.beginPath();pen.roundRect(-r*.55,-r*.72,r*1.1,r*1.44,3);pen.fill();pen.stroke()
        pen.fillStyle='#59eaff';pen.fillRect(-r*.11,-r*.65,r*.22,r*1.3);pen.restore()
      }
    }
  }
  addEventListener('pointermove',event=>{
    if(!running)return
    dx=event.clientX/w*2-1;dy=event.clientY/h*2-1
    if(event.pointerType==='mouse'){
      mouseX=event.clientX;mouseY=event.clientY
      ring.classList.toggle('over',!!event.target.closest('a,button,summary,[role=button]'))
      ring.hidden=!!event.target.closest('input,textarea,select')
    }
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>{ring.hidden=true;dx=dy=0})
  const stack=document.createElement('div')
  stack.className='warehouse'
  stack.setAttribute('aria-hidden','true')
  stack.innerHTML=Array.from({length:4},(_,i)=>'<div class="tray" style="--level:'+i+'"><div></div></div>').join('')
  document.querySelector('.bio>div:last-child').prepend(stack)
  const cards=document.querySelectorAll('article,.offers>div,#feed a,.flow>div')
  for(const card of cards){
    card.addEventListener('pointermove',e=>{
      if(!running)return
      const box=card.getBoundingClientRect()
      card.style.setProperty('--mx',e.clientX-box.left+'px')
      card.style.setProperty('--my',e.clientY-box.top+'px')
    })
  }
  function animate(now){
    if(now-last>30){
      if(running){
        t+=Math.min(65,now-last)/1000
        x+=(dx-x)*.14;y+=(dy-y)*.14
        followX+=(mouseX-followX)*.34;followY+=(mouseY-followY)*.34
        ring.style.transform='translate3d('+followX+'px,'+followY+'px,0)'
        art.style.transform='perspective(1100px) rotateX('+(-6*y)+'deg) rotateY('+(10*x)+'deg)'
        stack.style.transform='perspective(850px) rotateX(57deg) rotateZ('+(40+12*x+10*sin(t*.6))+'deg)'
      }
      if(running||repaint){draw();repaint=false}
      last=now
    }
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
})()

// Project the server aisle from world coordinates, with DOM hit targets on each rack.
;(()=>{
  const room=document.querySelector('#room'),canvas=document.querySelector('#aisle')
  const ctx=canvas.getContext('2d'),dialog=document.querySelector('#project')
  const projects=[...document.querySelectorAll('#projects article')]
  const labels=['Bank ML','Quiz','Power','Farm AI','HEMT','Heart AI']
  const buttons=projects.map((article,i)=>{
    const button=document.createElement('button')
    button.className='rack'
    button.innerHTML='<em><small>SRV 0'+(i+1)+'</small>'+labels[i]+'</em>'
    button.setAttribute('aria-label','Open '+article.querySelector('h3').textContent)
    button.onclick=()=>{
      const spec=document.querySelector('#spec')
      spec.replaceChildren(...[...article.querySelectorAll('small,h3,p,a,.stack')].map(el=>el.cloneNode(true)))
      dialog.showModal()
    }
    room.append(button)
    return button
  })
  document.querySelector('#closeRack').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  let w,h,cx=0,cy=0,tx=0,ty=0,age=0,previous=0,seen=false
  const colors=['#30dcff','#aa52ff']
  function project(x,y,z){
    return [w*(.5+(x-cx)/z),h*(.5+(y-cy)/z)]
  }
  function line(a,b,color,width=1){
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  function face(points,color){
    ctx.beginPath();points.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  function draw(){
    const glow=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.64)
    glow.addColorStop(0,'#381276');glow.addColorStop(.45,'#111336');glow.addColorStop(1,'#03030d')
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
    for(const s of [-1,1]){
      for(let x=-6;x<=6;x+=.35)line(project(x,s,1),project(x,s,17),'#6766c051')
      for(let z=1;z<=17;z+=.48)line(project(-9,s,z),project(9,s,z),'#7c67ff55')
      for(const dir of [-1,1]){
        const a=project(dir*.16,s,1),b=project(dir*.16,s,17)
        ctx.shadowColor=colors[dir>0?1:0];ctx.shadowBlur=13
        line(a,b,ctx.shadowColor,2)
        const z=2+age*2%10
        line(project(dir*.16,s,z),project(dir*.16,s,z+.7),'#fff',3)
        ctx.shadowBlur=0
      }
    }
    // Three rack pairs at progressively greater depths.
    for(let depth=2;depth>=0;depth--)for(const sign of [-1,1]){
      const i=sign<0?depth:5-depth,accent=colors[i%2]
      const z=[2.3,3.85,6.4][depth]
      const inner=.71,outer=1.10
      const p=project(sign*inner,-.85,z),q=project(sign*outer,.85,z)
      const left=Math.min(p[0],q[0]),top=p[1],width=Math.abs(p[0]-q[0]),height=q[1]-top
      const far=project(sign*inner,-.85,z*1.5)
      face([p,far,project(sign*inner,.85,z*1.5),project(sign*inner,.85,z)],sign<0?'#101739':'#1b103b')
      for(let j=0;j<16;j++){
        const yy=-.85+1.7*j/16
        line(project(sign*inner,yy,z),project(sign*inner,yy,z*1.5),j%5?'#303460':'#555ca6')
      }
      ctx.fillStyle='#07091a';ctx.fillRect(left,top,width,height)
      ctx.strokeStyle=accent;ctx.lineWidth=1.3;ctx.strokeRect(left,top,width,height)
      ctx.shadowColor=accent;ctx.shadowBlur=11
      line(p,project(sign*inner,.85,z),accent,3)
      ctx.shadowBlur=0
      for(let j=0;j<14;j++){
        const row=top+height*(.03+j*.068)
        ctx.fillStyle='#202642';ctx.fillRect(left+width*.06,row,width*.88,height*.052)
        ctx.fillStyle='#060a19';ctx.fillRect(left+width*.1,row+height*.01,width*.49,height*.03)
        for(let k=0;k<3;k++){
          ctx.fillStyle=sin(age*3+j*7+k*11+i)>.2?accent:'#434978'
          ctx.fillRect(left+width*(.66+k*.09),row+height*.02,width*.05,Math.max(2,height*.009))
        }
      }
      Object.assign(buttons[i].style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
    }
    // Central illuminated database stack
    const [x,y]=project(0,0,10),r=w*.041
    for(let i=2;i>=0;i--){
      const yy=y+(i-1)*h*.05+sin(age*2)*3
      ctx.fillStyle='#261968';ctx.strokeStyle='#8adfff'
      ctx.fillRect(x-r,yy,r*2,h*.028)
      for(const offset of [h*.028,0]){
        ctx.beginPath();ctx.ellipse(x,yy+offset,r,h*.017,0,0,Math.PI*2);ctx.fill();ctx.stroke()
      }
    }
  }
  new ResizeObserver(()=>{
    w=room.clientWidth;h=room.clientHeight
    const d=Math.min(2,devicePixelRatio)
    canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()
  }).observe(room)
  room.onpointermove=e=>{
    const rect=room.getBoundingClientRect()
    tx=((e.clientX-rect.left)/w-.5)*.08
    ty=((e.clientY-rect.top)/h-.5)*.28
  }
  room.onpointerleave=()=>tx=ty=0
  new IntersectionObserver(([entry])=>seen=entry.isIntersecting).observe(room)
  const bars=Array.from({length:28},()=>document.querySelector('#bars').appendChild(document.createElement('div')))
  const events=new Map(),history=[],log=document.querySelector('#log')
  let batch=0
  function ingest(){
    const count=18+Math.floor(Math.random()*42)
    for(let j=0;j<count;j++)events.set(batch+'-'+j,{batch,value:j})
    if(batch>=28)for(const [id,event] of events)if(event.batch===batch-28)events.delete(id)
    batch++;history.push(count);if(history.length>28)history.shift()
    bars.forEach((bar,i)=>bar.style.height=(history[i]||0)*1.65+'%')
    document.querySelector('#rows').textContent=events.size+' rows · '+count+' new'
    log.textContent='$ extract --batch '+batch+'\n> validate '+count+' events  [OK]\n> insert into events '
  }
  ingest()
  let next=2
  function loop(now){
    if(seen&&running&&!dialog.open&&now-previous>32){
      age+=Math.min(80,now-previous)/1000
      cx+=(tx-cx)*.13;cy+=(ty-cy)*.13
      if(age>=next){ingest();next=age+2}
      const command='> INSERT INTO events'
      log.textContent='$ extract --batch '+batch+'\n> validate '+history.at(-1)+' events  [OK]\n'+command.slice(0,Math.floor((2-next+age)*17))
      draw()
    }
    if(now-previous>32)previous=now
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
})()
const quickOpen=document.createElement('div')
quickOpen.className='serverKeys'
document.querySelectorAll('.rack').forEach((rack,i)=>{
  const key=document.createElement('button')
  const number='0'+(i+1)
  key.textContent=number+' '+rack.querySelector('em').lastChild.textContent
  key.onclick=()=>rack.click()
  rack.dataset.number=number
  quickOpen.append(key)
})
document.querySelector('#room').after(quickOpen)
