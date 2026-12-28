const {sin,cos}=Math
const motion=document.querySelector('#motion')
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
function updateMotion(){
  document.body.classList.toggle('paused',!running)
  motion.title=running?'Pause motion':'Play motion'
  motion.setAttribute('aria-label',motion.title)
  motion.textContent=running?'Ⅱ':'▶'
}
motion.onclick=()=>{running=!running;updateMotion()}
updateMotion()

// Each rack uses the corresponding project's existing text and source link.
const projects=[...document.querySelectorAll('article')]
const room=document.querySelector('#room'),servers=document.querySelector('#servers'),brief=document.querySelector('#brief')
const names=['Bank ML','QuizMaster','Heart','FarmLink','HEMT','Footstep','FinSight']
projects.forEach((card,i)=>{
  card.id='project-'+(i+1)
  const rack=document.createElement('button')
  rack.className='rack'
  rack.innerHTML='<span class="slots"></span><b><small>SRV 0'+(i+1)+'</small>'+names[i]+'</b>'
  rack.setAttribute('aria-label',card.querySelector('h3').textContent)
  rack.setAttribute('aria-controls','brief')
  rack.onclick=()=>{
    for(const item of servers.children)item.setAttribute('aria-pressed',item===rack)
    const link=document.createElement('a')
    link.href='#'+card.id
    link.textContent='See project ↓'
    link.onclick=()=>{
      document.querySelector('#filters button').click()
      card.querySelector('details').open=true
    }
    brief.replaceChildren(...[...card.querySelectorAll('small,h3,p,a')].map(node=>node.cloneNode(true)),link)
  }
  servers.append(rack)
})
servers.firstChild.click()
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
let age=0,seen=false
new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(room)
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
  ring.id="cursor";document.body.append(ring)
  let w,h,scale,paths=[],t=0,last=0,x=0,y=0,dx=0,dy=0,repaint=true
  let mouseX=-100,mouseY=-100,followX=-100,followY=-100
  const sections=[...document.querySelectorAll('#work,#about,footer')]
  function layout(){
    w=document.documentElement.clientWidth;h=innerHeight
    scale=Math.min(devicePixelRatio,1.6)
    scene.width=w*scale;scene.height=h*scale
    pen.setTransform(scale,0,0,scale,0,0)
    const margin=(w-document.body.clientWidth)/2
    const narrow=w<800
    const left=margin*.46,right=w-left
    const route=[[left,-55,-20],[left,75,0]]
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
    const size=Math.min(10,w*.012)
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
  const diagram=document.querySelector('.diagram')
  const panels=document.querySelectorAll('.tilt,form,.links')
  for(const panel of panels){
    panel.addEventListener('pointermove',e=>{
      if(!running||e.pointerType!=='mouse')return
      const box=panel.getBoundingClientRect()
      panel.style.transform='perspective(950px) rotateY('+((e.clientX-box.left)/box.width*9-4.5)+'deg) rotateX('+(4-(e.clientY-box.top)/box.height*8)+'deg)'
    })
    panel.onpointerleave=()=>panel.style.transform=''
  }
  function animate(now){
    if(now-last>32){
      const dt=Math.min(70,now-last)/1000
      if(running){
        t+=dt
        x+=(dx-x)*.12;y+=(dy-y)*.12
        ring.style.setProperty('--x',mouseX+'px')
        ring.style.setProperty('--y',mouseY+'px')
        diagram.style.transform='perspective(1150px) rotateY('+(x*5)+'deg) rotateX('+(-y*4)+'deg)'
        servers.style.transform='rotateX('+(-8-y*6)+'deg) rotateY('+(-6+x*5)+'deg)'
        if(seen){
          age+=dt
          if(age>=next){ingest();next=age+2}
          log.textContent='$ extract --batch '+batch+'\n> validate '+history.at(-1)+' events  [OK]\n'+' > INSERT INTO events'.slice(0,Math.floor((2-next+age)*17))
        }
      }
      if(running||repaint){draw();repaint=false}
      last=now
    }
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
})()
document.querySelector('#runBatch').onclick=()=>{ingest();next=age+2}
