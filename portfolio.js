const cards=[...document.querySelectorAll('[data-topic]')]
const filters=document.querySelector('#filters')
for(const topic of new Set(['All',...cards.map(card=>card.dataset.topic)])){
  const control=document.createElement('button')
  control.textContent=topic
  control.setAttribute('aria-pressed',topic==='All')
  control.onclick=()=>{
    for(const b of filters.children)b.setAttribute('aria-pressed',b===control)
    for(const card of cards)card.hidden=topic!=='All'&&topic!==card.dataset.topic
  }
  filters.append(control)
}
filters.hidden=false

const feed=document.querySelector('#feed'), info=document.querySelector('#status')
const owner='ruthrunraja21-bit'
function showRepos(repos,label){
  if(!repos.length)return
  feed.replaceChildren()
  for(const repo of repos){
    const link=document.createElement('a'), meta=document.createElement('small')
    link.href='https://github.com/'+owner+'/'+encodeURIComponent(repo.name)
    link.textContent=repo.name
    meta.textContent=(repo.language||'Project')+' · '+new Date(repo.pushed_at).toLocaleDateString('en-GB')
    link.append(meta)
    feed.append(link)
  }
  info.textContent=label
}
async function refresh(){
  try{
    const response=await fetch('https://api.github.com/users/'+owner+'/repos?sort=pushed&per_page=100',{signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error()
    const items=(await response.json()).filter(r=>!r.fork&&!r.archived&&r.size&&!['RUTHRAN','ruthran-portfolio'].includes(r.name)).slice(0,3)
    showRepos(items,'Recent pushes')
    try{localStorage.setItem('repos',JSON.stringify(items))}catch{}
  }catch{
    try{showRepos(JSON.parse(localStorage.getItem('repos')||'[]'),'Saved results')}catch{}
  }
}
refresh()
setInterval(()=>{if(!document.hidden)refresh()},1800000)

const inquiry=document.querySelector('#inquiry')
const feedback=inquiry.querySelector('[role=status]')
const fields=inquiry.elements
document.querySelectorAll('.offers a').forEach(link=>{
  link.onclick=()=>{fields.service.value=link.parentElement.querySelector('h3').textContent}
})
fields.message.oninput=()=>fields.message.setCustomValidity(fields.message.value.trim()?'':'Please enter a message.')
function draft(){
  return [fields.message.value.trim(),'',fields.sender.value.trim(),fields.reply.value].join('\r\n')
}
inquiry.onsubmit=event=>{
  event.preventDefault()
  feedback.textContent='Send the draft in your email app. If it didn’t open, copy the message and email ruthrunraja21@gmail.com.'
  location.href='mailto:ruthrunraja21@gmail.com?subject='+encodeURIComponent(fields.service.value)+'&body='+encodeURIComponent(draft())
}
document.querySelector('#copy').onclick=async()=>{
  if(!inquiry.reportValidity())return
  try{
    await navigator.clipboard.writeText(fields.service.value+'\n\n'+draft())
    feedback.textContent='Copied. Paste your message into an email to ruthrunraja21@gmail.com.'
  }catch{
    fields.message.select()
    feedback.textContent='Copy the selected text manually and email ruthrunraja21@gmail.com.'
  }
}

const viewer=document.querySelector('#architecture')
const mapImage=viewer.querySelector('img')
const mapBase=document.currentScript.src||document.baseURI
let zoom=1
function setZoom(value){
  zoom=Math.min(6,Math.max(1,value))
  mapImage.style.width=zoom*100+'%'
  mapImage.style.maxHeight=zoom===1?'60vh':'none'
}
document.addEventListener('click',event=>{
  const control=event.target.closest('.map')
  if(!control)return
  const file=control.dataset.file
  const title=control.closest('article,#brief').querySelector('h3').textContent
  viewer.querySelector('strong').textContent=title
  viewer.querySelector('a').href='https://gitdiagram.com/ruthrunraja21-bit/'+file
  mapImage.src=new URL(file+'.svg',mapBase)
  mapImage.alt=title+' application architecture'
  setZoom(1)
  viewer.showModal()
})
viewer.querySelector('#plus').onclick=()=>setZoom(zoom*1.5)
viewer.querySelector('#minus').onclick=()=>setZoom(zoom/1.5)
viewer.querySelector('#exitMap').onclick=()=>viewer.close()
