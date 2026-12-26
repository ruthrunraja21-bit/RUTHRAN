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
    const items=(await response.json()).filter(r=>!r.fork&&!r.archived&&r.size&&r.name!=='RUTHRAN').slice(0,3)
    showRepos(items,'Recent pushes')
    try{localStorage.setItem('repos',JSON.stringify(items))}catch{}
  }catch{
    try{showRepos(JSON.parse(localStorage.getItem('repos')||'[]'),'Saved results')}catch{}
  }
}
refresh()
setInterval(()=>{if(!document.hidden)refresh()},1800000)
// Let LinkedIn render its public profile card. Keep the direct link available.
const badge=document.querySelector('.badge-base')
const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  observer.disconnect()
  const script=document.createElement('script')
  script.src='https://platform.linkedin.com/badges/js/profile.js'
  script.async=true
  document.body.append(script)
},{rootMargin:'400px'})
observer.observe(document.querySelector('#about'))
