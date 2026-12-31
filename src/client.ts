import { drawWave } from './wave'
import { mountSphere } from './sphere'
import { mountBankAssist } from './bankassist-gallery'

const canvas = document.querySelector<HTMLCanvasElement>('.wave')!
new ResizeObserver(() => drawWave(canvas)).observe(canvas)

const menu = document.querySelector<HTMLButtonElement>('.menu-toggle')!
const nav = document.querySelector<HTMLElement>('#main-nav')!

function setMenu(open: boolean) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target as Node)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!(event.target as Element).closest('.site-header')) setMenu(false)
})
window.matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false))

const tabList = document.querySelector<HTMLElement>('.project-tabs')!
const tabs = [...tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
const groups = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')!)!)

function showGroup(index: number) {
  tabs.forEach((tab, i) => {
    const selected = i === index
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    groups[i].hidden = !selected
  })
}

function chooseGroup(index: number) {
  if (!groups[index].hidden) return
  showGroup(index)
  // Change the shareable address without jumping away from the controls.
  history.pushState(null, '', '#' + groups[index].id)
}

tabs.forEach((tab, index) => {
  groups[index].setAttribute('role', 'tabpanel')
  tab.addEventListener('click', () => chooseGroup(index))
  tab.addEventListener('keydown', event => {
    let next
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % tabs.length; break
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break
      case 'Home': next = 0; break
      case 'End': next = tabs.length - 1; break
      default: return
    }
    event.preventDefault()
    chooseGroup(next)
    tabs[next].focus()
  })
})

function showLinkedProject(hash: string, restoreScroll = false) {
  const target = document.getElementById(hash.slice(1))
  const index = groups.findIndex(group => group.contains(target))
  if (index < 0) {
    if (hash === '' || hash === '#projects') showGroup(0)
    return
  }
  const wasHidden = groups[index].hidden
  showGroup(index)
  if (restoreScroll && wasHidden) target?.scrollIntoView()
}

showGroup(0)
tabList.hidden = false
showLinkedProject(location.hash, true)
window.addEventListener('hashchange', () => showLinkedProject(location.hash, true))

// Reveal the article before native fragment navigation sets the next keyboard stop.
for (const link of document.querySelectorAll<HTMLAnchorElement>('.capabilities a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    showLinkedProject(link.hash)
  })
}

const links = [...nav.querySelectorAll('a[href^="#"]')]
const targets = links.map(link => document.querySelector<HTMLElement>(link.getAttribute('href')!)!)
const header = document.querySelector('header')!

// A direct visit may position the heading before fonts and project tabs settle.
const initialSection = location.hash.slice(1)
if (initialSection === 'projects' || initialSection === 'research') {
  window.addEventListener('pageshow', async event => {
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (event.persisted || navigation?.type === 'back_forward') return
    await document.fonts.ready
    requestAnimationFrame(() => {
      if (location.hash !== '#' + initialSection) return
      const title = document.getElementById(initialSection + '-title')!.getBoundingClientRect()
      if (title.top < header.offsetHeight || title.bottom > innerHeight) {
        document.getElementById(initialSection)!.scrollIntoView({ behavior: 'instant' })
      }
    })
  }, { once: true })
}

function highlightSection() {
  const threshold = header.offsetHeight + 110
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1
  // On tall screens Research and Contact can share the same final scroll position.
  const current = atEnd
    ? targets.find(el => '#' + el.id === location.hash && el.getBoundingClientRect().top >= header.offsetHeight) ?? targets.at(-1)
    : targets.findLast(el => el.getBoundingClientRect().top <= threshold)
  for (const [index, link] of links.entries()) {
    if (targets[index] === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

window.addEventListener('scroll', highlightSection, { passive: true })
window.addEventListener('resize', highlightSection)
window.addEventListener('hashchange', highlightSection)
highlightSection()

const viewer = document.querySelector('dialog')!
const figure = viewer.querySelector('img')!
const panel = viewer.querySelector<HTMLElement>('.figure-view')!
const zoom = viewer.querySelector<HTMLButtonElement>('.zoom-figure')!

for (const gallery of document.querySelectorAll<HTMLElement>('.project-gallery')) {
  const controls = gallery.querySelector<HTMLElement>('.project-views')!
  const buttons = controls.querySelectorAll('button')
  const link = gallery.querySelector('a')!
  const image = link.querySelector('img')!
  const caption = gallery.querySelector('figcaption span')!
  controls.hidden = false
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const { src, alt, width, height, caption: title } = button.dataset
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button))
      link.href = image.src = src!
      image.alt = alt!
      image.width = Number(width)
      image.height = Number(height)
      caption.textContent = title!
    })
  }
}

function setZoom(enlarged: boolean) {
  panel.classList.toggle('zoomed', enlarged)
  zoom.textContent = enlarged ? 'Fit to screen' : 'Zoom in'
  panel.scrollTo(0, 0)
}

function displayFigure(link: HTMLAnchorElement) {
  const image = link.querySelector('img')!
  figure.src = link.href
  figure.alt = image.alt
  panel.style.setProperty('--natural-width', (image.naturalWidth || image.getAttribute('width')) + 'px')
  viewer.querySelector('#figure-title')!.textContent = link.dataset.figureTitle ?? link.nextElementSibling!.textContent
  setZoom(false)
}

for (const link of document.querySelectorAll<HTMLAnchorElement>('.diagram')) {
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    displayFigure(link)
    viewer.showModal()
  })
}
zoom.addEventListener('click', () => setZoom(!panel.classList.contains('zoomed')))
viewer.querySelector('.close-figure')!.addEventListener('click', () => viewer.close())
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close()
})

const sphere = document.querySelector<HTMLElement>('.ml-orb')
if (sphere) mountSphere(sphere)

const bankAssist = document.getElementById('bankassist-ai')
if (bankAssist) mountBankAssist(bankAssist, viewer, displayFigure)
