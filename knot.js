const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),button=document.querySelector('button')
const {sin,cos,PI,random}=Math, points=[],stars=[]
// Sweep a circular tube around a trefoil using a local orthonormal frame.
function curve(t){
  return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)*1.35]
}
function unit(v){const m=Math.hypot(...v);return v.map(x=>x/m)}
function cross([x,y,z],[a,b,c]){return [y*c-z*b,z*a-x*c,x*b-y*a]}
for(let i=0;i<600;i++){
  const t=i*PI/300,p=curve(t),d=unit(curve(t+.001).map((x,j)=>x-p[j]))
  const u=unit(cross(d,[0,0,1])),v=cross(d,u)
  for(let k=0;k<58;k++){
    const a=k*PI/29+t*3,r=.64+.06*sin(5*t)+(k>53?random()*.45:0)
    points.push([...p.map((x,j)=>x+r*(u[j]*cos(a)+v[j]*sin(a))),k%6===0?1.5:random()*.75+.4])
  }
}
for(let i=0;i<1100;i++){
  const a=random()*PI*2,r=random()*430
  stars.push([450+r*cos(a),450+r*sin(a),random()*2,random()*(1-r/430)])
}
let yaw=.15,pitch=-.32,drag=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(){
  ctx.clearRect(0,0,900,900)
  ctx.fillStyle='#78ffdf'
  for(const [x,y,s,b] of stars){ctx.globalAlpha=b;ctx.fillRect(x,y,s,s)}
  const c=cos(yaw),s=sin(yaw),h=cos(pitch),g=sin(pitch)
  ctx.globalCompositeOperation='lighter'
  for(const [x,y,z,b] of points){
    const w=z*c-x*s,depth=y*g+w*h,scale=1070/(11-depth)
    const size=b*scale*.021
    ctx.globalAlpha=Math.min(1,(.46+depth*.125)*b)
    ctx.fillStyle=depth>1?'#75ffcf':depth>-.5?'#18e6b8':'#119aa9'
    ctx.fillRect(450+(x*c+z*s)*scale,450+(y*h-w*g)*scale,size,size)
  }
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=true}
canvas.onlostpointercapture=()=>drag=false
canvas.onpointermove=e=>{if(drag){yaw+=e.movementX*.009;pitch+=e.movementY*.009;draw()}}
function label(){
  button.textContent=playing?'Ⅱ':'▶'
  button.setAttribute('aria-label',playing?'Pause rotation':'Play rotation')
}
button.onclick=()=>{playing=!playing;label()}
let last=0
function frame(now){
  if(now-last>32){
    if(playing&&!drag&&canvas.getBoundingClientRect().bottom>0){yaw+=Math.min(now-last,80)*.00023;draw()}
    last=now
  }
  requestAnimationFrame(frame)
}
label();draw();requestAnimationFrame(frame)
