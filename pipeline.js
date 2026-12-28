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
    brief.replaceChildren(...[...card.querySelectorAll('small,h3,p,button.map,a')].map(node=>node.cloneNode(true)),link)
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
;(()=>{
  const ring=document.createElement('div')
  ring.id='cursor';document.body.append(ring)
  let last=0,x=0,y=0,dx=0,dy=0,mouseX=-500,mouseY=-500
  addEventListener('pointermove',event=>{
    if(!running)return
    dx=event.clientX/innerWidth*2-1;dy=event.clientY/innerHeight*2-1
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

      last=now
    }
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
})()
document.querySelector('#runBatch').onclick=()=>{ingest();next=age+2}

// Sparse background packets share the site's CSS pause control.
;(()=>{
  const field=document.createElement('div')
  field.className='data-drift'
  field.setAttribute('aria-hidden','true')
  for(let i=0;i<24;i++){
    const bit=document.createElement('span')
    const seconds=24+(i*7)%19
    bit.style.top=(2+(i*37)%96)+'%'
    bit.style.animationDuration=seconds+'s'
    bit.style.animationDelay=-(seconds*((i*61+17)%100)/100)+'s'
    if(i%3===0)bit.textContent=((i*13+41)%256).toString(2).padStart(8,'0')
    field.append(bit)
  }
  document.body.prepend(field)
})()
