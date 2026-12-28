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
