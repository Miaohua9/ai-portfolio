export function mountBankAssist(card: HTMLElement, viewer: HTMLDialogElement, displayFigure: (link: HTMLAnchorElement) => void) {
  const gallery = card.querySelector<HTMLElement>('.bank-gallery')!
  const stage = gallery.querySelector<HTMLElement>('.bank-stage')!
  const examples = [...stage.querySelectorAll<HTMLElement>('.bank-example')]
  const devices = gallery.querySelector<HTMLElement>('.bank-devices')!
  const controls = gallery.querySelector<HTMLElement>('.bank-controls')!
  const play = controls.querySelector<HTMLButtonElement>('.bank-play')!
  const enlarge = controls.querySelector<HTMLButtonElement>('.bank-expand')!
  const notes = gallery.querySelector<HTMLElement>('.bank-notes')!
  const name = gallery.querySelector<HTMLElement>('.bank-case-name')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let current = 0
  let visible = false
  let playing = !reduced.matches
  let timer = 0

  devices.hidden = controls.hidden = false
  // Reuse the selectors in the figure viewer only while a banking screenshot is open.
  const viewerTools = document.createElement('div')
  viewerTools.className = 'bank-viewer-tools'
  viewerTools.append(devices.cloneNode(true), controls.cloneNode(true))
  viewerTools.querySelectorAll('.bank-play, .bank-expand').forEach(button => button.remove())

  function currentLink() {
    return examples[current].querySelector<HTMLAnchorElement>('a:not([hidden])')!
  }

  function schedule() {
    window.clearInterval(timer)
    const running = playing && visible && !document.hidden
    play.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow')
    play.toggleAttribute('data-playing', playing)
    notes.setAttribute('aria-live', running ? 'off' : 'polite')
    if (running) timer = window.setInterval(() => select(current + 1), 10000)
  }

  function playback(enabled: boolean) {
    playing = enabled
    schedule()
  }

  function select(index: number, format = stage.dataset.format!) {
    current = (index + examples.length) % examples.length
    stage.dataset.format = format
    examples.forEach((scene, i) => {
      scene.hidden = i !== current
      for (const link of scene.querySelectorAll<HTMLAnchorElement>('a')) link.hidden = link.dataset.device !== format
      notes.children[i].setAttribute('aria-hidden', String(i !== current))
    })
    for (const surface of [gallery, viewerTools]) {
      surface.querySelectorAll<HTMLButtonElement>('button[data-device]').forEach(button =>
        button.setAttribute('aria-pressed', String(button.dataset.device === format)))
      surface.querySelectorAll<HTMLButtonElement>('.bank-dot').forEach((button, i) =>
        button.setAttribute('aria-pressed', String(i === current)))
    }
    name.textContent = controls.querySelector<HTMLElement>('.bank-dot[aria-pressed="true"]')!.dataset.title!
    if (viewerTools.isConnected) displayFigure(currentLink())
  }

  for (const surface of [gallery, viewerTools]) {
    const formats = [...surface.querySelectorAll<HTMLButtonElement>('button[data-device]')]
    const dots = [...surface.querySelectorAll<HTMLButtonElement>('.bank-dot')]
    formats.forEach(button => button.addEventListener('click', () => {
      playback(false)
      select(current, button.dataset.device)
    }))
    dots.forEach((button, index) => button.addEventListener('click', () => {
      playback(false)
      select(index)
    }))
    surface.addEventListener('keydown', event => {
      const target = event.target as HTMLElement
      if (event.altKey || event.ctrlKey || event.metaKey || target === play) return
      const device = target.closest('button[data-device]')
      const buttons = device ? formats : dots
      const position = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true')
      let next
      switch (event.key) {
        case 'ArrowLeft': next = (position + buttons.length - 1) % buttons.length; break
        case 'ArrowRight': next = (position + 1) % buttons.length; break
        case 'Home': next = 0; break
        case 'End': next = buttons.length - 1; break
        default: return
      }
      event.preventDefault()
      buttons[next].click()
      const focus = stage.contains(target) ? currentLink() : buttons[next]
      focus.focus({ preventScroll: true })
    })
  }

  play.addEventListener('click', () => playback(!playing))
  gallery.addEventListener('focusin', event => { if (event.target !== play) playback(false) })
  enlarge.addEventListener('click', () => currentLink().click())
  stage.addEventListener('click', () => {
    playback(false)
    if (viewer.open) viewer.append(viewerTools)
  })
  viewer.addEventListener('close', () => {
    if (!viewerTools.isConnected) return
    viewerTools.remove()
    // The browser cannot restore focus to a screenshot hidden by a format change.
    if (document.activeElement === document.body) currentLink().focus({ preventScroll: true })
  })

  let start: PointerEvent | undefined
  let swiped = false
  stage.addEventListener('pointerdown', event => {
    swiped = false
    start = event.isPrimary && event.button === 0 ? event : undefined
    playback(false)
  })
  stage.addEventListener('pointercancel', () => { start = undefined })
  stage.addEventListener('pointerup', event => {
    if (!start || start.pointerId !== event.pointerId) return
    const dx = event.clientX - start.clientX
    const dy = event.clientY - start.clientY
    start = undefined
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.4)) {
      swiped = true
      select(current + (dx < 0 ? 1 : -1))
    }
  })
  stage.addEventListener('click', event => {
    if (!swiped || !event.detail) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }, true)

  // Defer the other screenshots until the card is in view.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .25
    if (visible) stage.querySelectorAll('img').forEach(image => { image.loading = 'eager' })
    schedule()
  }, { threshold: .25 }).observe(gallery)
  document.addEventListener('visibilitychange', schedule)
  reduced.addEventListener('change', () => { if (reduced.matches) playback(false) })
  schedule()
}
