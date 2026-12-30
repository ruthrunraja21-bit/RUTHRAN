(() => {
  const levels = [0, 0, 0, 0, 0, 4, 40, 57, 40, 16, 8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 15, 10, 10, 9, 7, 9, 15, 15, 12, 4, 0, 1, 7, 10, 7, 5, 4, 1, 0, 0, 6, 7, 6, 6, 0, 3, 3, 3, 4, 6, 10, 11, 10, 7, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 12, 7, 4, 3, 11, 17, 13, 4, 10, 12, 4, 2, 0, 1, 7, 9, 10, 10, 0, 2, 2, 7, 13, 12, 5, 0, 0, 0, 0, 0, 0, 0, 6, 10, 9, 9, 2, 0, 0, 6, 15, 13, 8, 12, 2, 0, 1, 3, 1, 1, 5, 10, 12, 10, 6, 9, 4, 1, 4, 4, 0, 0, 0, 6, 9, 9, 7, 7, 1, 1, 3, 5, 6, 6, 7, 8, 7, 7, 4, 0, 1, 5, 8, 8, 4, 2, 2, 5, 5, 6, 7, 7, 4, 2, 4, 6, 6, 4, 3, 3, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 3, 11, 6, 6, 2, 1, 18, 13, 2, 2, 2, 10, 16, 14, 11, 5, 2, 8, 10, 9, 7, 3, 3, 5, 6, 6, 2, 3, 7, 7, 7, 3, 0, 8, 10, 10, 8, 9, 7, 3, 5, 3, 5, 3, 2, 1, 1, 0, 0, 1, 4, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 16, 10, 10, 9, 8, 5, 4, 5, 0, 5, 25, 23, 20, 17, 15, 11, 9, 8, 4, 1, 0, 11, 16, 19, 22, 11, 14, 8, 1, 7, 9, 8, 3, 5, 6, 9, 10, 9, 9, 8, 7, 2, 3, 6, 4, 0, 7, 13, 10, 12, 11, 7, 2, 5, 0, 0, 4, 6, 7, 4, 0, 1, 6, 8, 5, 5, 6, 0, 0, 0, 6, 8, 6, 11, 15, 14, 14, 14, 15, 12, 4, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 4, 14, 13, 11, 5, 0, 0, 5, 12, 13, 12, 10, 7, 5, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 2, 9, 18, 14, 10, 3, 4, 4, 0, 0, 11, 15, 12, 12, 7, 0, 0, 0, 0, 0, 0, 0, 0, 1, 7, 9, 10, 10, 9, 7, 1, 4, 7, 6, 7, 5, 4, 1, 1, 4, 1, 0, 0, 0, 2, 4, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 21, 15, 14, 19, 18, 15, 6, 5, 10, 7, 3, 4, 16, 19, 3, 7, 6, 1, 4, 4, 0, 0, 9, 11, 9, 8, 7, 6, 6, 5, 4, 2, 4, 2, 0, 2, 7, 8, 8, 1, 0, 0, 8, 14, 11, 9, 10, 11, 14, 17, 13, 9, 4, 0, 1, 5, 5, 7, 11, 10, 10, 4, 0, 5, 7, 6, 4, 1, 2, 3, 5, 4, 4, 6, 8, 5, 5, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 14, 14, 11, 10, 11, 13, 20, 19, 15, 11, 7, 1, 12, 13, 13, 5, 9, 8, 8, 9, 8, 8, 6, 2, 2, 2, 6, 6, 4, 3, 2, 0, 0, 0, 0, 0, 0, 0, 5, 8, 9, 8, 8, 4, 0, 5, 4, 11, 18, 17, 14, 14, 14, 11, 2, 1, 6, 7, 7, 7, 8, 8, 8, 7, 5, 3, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 17, 8, 5, 11, 1, 0, 0, 10, 10, 11, 9, 7, 11, 12, 13, 10, 5, 2, 2, 6, 10, 9, 5, 0, 0, 0, 4, 10, 4, 0, 1, 3, 2, 6, 7, 8, 11, 9, 5, 0, 0, 0, 5, 6, 5, 1, 1, 3, 8, 12, 14, 14, 5, 0, 0, 6, 4, 1, 0, 3, 10, 12, 16, 14, 6, 1, 1, 0, 0, 6, 10, 10, 9, 8, 4, 0, 2, 2, 0, 0, 0, 0, 0, 4, 10, 5, 6, 10, 11, 9, 7, 8, 6, 3, 12, 18, 10, 2, 3, 6, 4, 9, 12, 11, 9, 1, 0, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 3, 14, 17, 16, 14, 12, 10, 8, 2, 2, 15, 5, 1, 11, 15, 12, 11, 13, 2, 1, 1, 0, 0, 3, 17, 20, 17, 11, 2, 2, 5, 10, 9, 10, 4, 0, 5, 15, 17, 15, 7, 10, 10, 10, 9, 8, 8, 3, 3, 2, 5, 3, 3, 3, 4, 5, 2, 4, 3, 1, 2, 2, 2, 2, 1, 0, 1, 5, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 20, 17, 10, 0, 7, 18, 17, 10, 2, 5, 13, 13, 14, 14, 15, 8, 0, 3, 8, 15, 12, 1, 1, 0, 12, 16, 12, 10, 8, 10, 9, 8, 7, 7, 5, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 9, 7, 0, 2, 3, 0, 3, 2, 0, 1, 8, 9, 9, 8, 8, 5, 2, 0, 0, 0, 0, 0, 0, 0, 8, 16, 11, 13, 13, 7, 2, 2, 1, 5, 8, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  const get = id => document.getElementById(id)
  const track = get('welcome'), button = get('meet'), panel = get('speech')
  const portrait = document.querySelector('.portrait')
  const captions = [
    [0, "Hi, I’m Ruthran from Chennai.", "Chennai"],
    [2.6, "I hold a B.Tech in Electronics and Communication Engineering", "B.Tech"],
    [7, "with a specialization in Data Science.", "Data Science"],
    [10, "I’m an aspiring Data Engineer", "Data Engineer"],
    [12, "skilled in SQL, Python, PySpark, and Databricks.", "SQL · Python"],
    [14.4, "skilled in SQL, Python, PySpark, and Databricks.", "PySpark · Databricks"],
    [17, "I also have experience in AI prompt engineering,", "AI prompting"],
    [20.6, "AI automation, and Power BI.", "AI · Power BI"],
    [24, "As a freelancer, I create interactive dashboards,", "Dashboards"],
    [27.5, "design websites, and develop hardware automation solutions.", "Web design"],
    [29, "design websites, and develop hardware automation solutions.", "Hardware automation"],
    [31.7, "Welcome to my portfolio.", "Ruthran S"],
    [33.7, "Let’s explore what I’ve built!", "Projects"]
  ]
  const planet = document.querySelector('.planet')
  const packet = document.createElement('b')
  packet.className = 'voice-packet'
  packet.setAttribute('aria-hidden','true')
  planet.append(packet, panel)
  new IntersectionObserver(([entry]) => {
    panel.classList.toggle('docked', entry.isIntersecting)
  }, {rootMargin:'0px 0px -60px 0px'}).observe(planet.querySelector('small'))
  const bars = Array.from({length: 13}, () => {
    const bar = document.createElement('i')
    portrait.append(bar)
    return bar
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame
  function update() {
    const time = track.currentTime
    const [,line,tag] = captions.filter(([start]) => time >= start).pop()
    if (packet.textContent !== tag) packet.textContent = tag
    if (panel.firstChild.textContent !== line) panel.firstChild.textContent = line
    if (!reduced.matches && !document.body.classList.contains('paused')) {
      bars.forEach((bar,i) => {
        const amp = levels[Math.floor(time*25)-Math.abs(i-6)] || 0
        bar.style.height = (3 + amp * .32) + 'px'
      })
    }
    frame = requestAnimationFrame(update)
  }
  function reset() {
    cancelAnimationFrame(frame)
    portrait.classList.remove('talking')
    packet.textContent = ""
    panel.hidden = true
    button.textContent = '▶ Play voice intro'
  }
  function stop() {
    track.pause()
    track.currentTime = 0
    reset()
  }
  track.onplaying = () => {
    invite.hidden = true
    cancelAnimationFrame(frame)
    panel.hidden = false
    button.textContent = '■ Stop intro'
    portrait.classList.add('talking')
    update()
  }
  track.onpause = track.onended = reset
  const invite = get('listen')
  track.controls = false
  button.hidden = false
  function unavailable() {
    reset()
    invite.hidden = true
    button.textContent = '↻ Retry voice intro'
    track.controls = true
  }
  track.onerror = unavailable
  function play() {
    invite.hidden = true
    if (track.error) track.load()
    track.play().catch(error => {
      if (error.name === 'AbortError') return
      if (error.name === 'NotAllowedError') invite.hidden = false
      else unavailable()
    })
  }
  get('startVoice').onclick = play
  get('dismissVoice').onclick = () => { invite.hidden = true }
  document.addEventListener('click', event => {
    if (!invite.hidden && event.isTrusted &&
        !event.target.closest('button,a,input,select,textarea,summary,dialog,audio')) play()
  }, true)
  button.onclick = () => track.paused ? play() : stop()
  get('quiet').onclick = stop
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  if (!document.hidden) play()
  else document.addEventListener('visibilitychange', play, {once:true})
})()
