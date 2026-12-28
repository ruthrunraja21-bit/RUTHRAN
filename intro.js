(() => {
  const levels = [0, 1, 0, 0, 7, 31, 27, 30, 27, 19, 10, 6, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 4, 21, 19, 14, 13, 14, 15, 15, 1, 1, 3, 13, 14, 14, 17, 11, 9, 7, 7, 6, 2, 1, 3, 3, 2, 2, 1, 0, 0, 0, 0, 0, 0, 7, 15, 13, 11, 15, 13, 10, 11, 3, 3, 4, 2, 0, 0, 14, 15, 17, 13, 12, 13, 9, 9, 7, 2, 9, 14, 14, 17, 8, 14, 8, 1, 5, 7, 6, 2, 3, 4, 6, 6, 6, 5, 5, 3, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 8, 11, 11, 7, 7, 7, 7, 7, 7, 7, 6, 2, 0, 4, 5, 5, 14, 9, 11, 9, 6, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 7, 12, 10, 5, 8, 16, 14, 1, 0, 4, 8, 2, 0, 0, 1, 9, 19, 14, 9, 0, 0, 8, 12, 13, 12, 10, 5, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 17, 4, 4, 2, 0, 1, 5, 8, 9, 13, 18, 20, 19, 17, 11, 8, 4, 0, 0, 0, 0, 0, 0, 0, 0, 1, 10, 27, 22, 11, 3, 5, 2, 0, 3, 15, 17, 16, 13, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 13, 20, 21, 10, 10, 1, 2, 10, 11, 9, 1, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 6, 8, 6, 2, 0, 0, 6, 14, 15, 15, 16, 23, 27, 25, 18, 15, 17, 19, 7, 7, 7, 6, 5, 6, 6, 2, 4, 2, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 16, 38, 22, 1, 1, 11, 11, 8, 1, 2, 3, 7, 11, 15, 12, 4, 0, 4, 10, 8, 2, 0, 0, 5, 8, 6, 5, 6, 6, 6, 9, 7, 6, 5, 1, 0, 0, 0]
  const get = id => document.getElementById(id)
  const track = get('welcome'), button = get('meet'), panel = get('speech')
  const portrait = document.querySelector('.portrait')
  const captions = [
    [0, "Hi, I’m Ruthran S."],
    [1.96, "I’m an aspiring data engineer from Chennai."],
    [5.23, "I work with Python, SQL, PySpark,"],
    [8.22, "Databricks and AI automation."],
    [11.36, "Welcome to my portfolio."]
  ]
  const bars = Array.from({length: 13}, () => {
    const bar = document.createElement('i')
    portrait.append(bar)
    return bar
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame
  function update() {
    const time = track.currentTime
    const line = captions.filter(([start]) => time >= start).pop()[1]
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
