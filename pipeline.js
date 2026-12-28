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
