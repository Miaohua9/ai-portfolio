import type { CSSProperties } from 'react'
import { LuExpand, LuMonitor, LuPause, LuPlay, LuSmartphone } from 'react-icons/lu'
import { site } from '../site.mjs'
import type { projects } from './content.ts'

type BankAssist = Extract<typeof projects[number], { slides: readonly unknown[] }>
const devices = ['mobile', 'desktop'] as const

export function BankAssistGallery({ project }: { project: BankAssist }) {
  const { id, title, caption, coverage, slides } = project
  return (
    <figure className="bank-gallery" aria-label={title + ' screenshots'} aria-roledescription="carousel">
      <div className="bank-device-bar">
        <div className="bank-devices" role="group" aria-label="Screenshot format" hidden>
          <button type="button" data-device="mobile" aria-pressed="true"><LuSmartphone aria-hidden="true" />Mobile</button>
          <button type="button" data-device="desktop" aria-pressed="false"><LuMonitor aria-hidden="true" />Desktop</button>
        </div>
        <span className="bank-source"><span>{coverage} · </span>{caption}</span>
      </div>
      <div className="bank-stage" data-format="mobile">
        {slides.map((slide, index) => (
          <div className="bank-example" key={slide.name} id={id + '-' + slide.name} hidden={index !== 0}>
            {devices.map(device => {
              const { width, height, alt } = slide[device]
              const path = `images/${id}/${device}/${slide.name}.webp`
              return (
                <a className="diagram" key={device} data-device={device} hidden={device !== 'mobile'}
                   href={site.pathname + path} aria-label={`Enlarge ${title} ${device} screenshot. ${slide.title}`}
                   aria-describedby={id + '-note-' + index}
                   data-figure-title={`${title} · ${slide.title} · ${caption}`}>
                  <span className="bank-screen" style={{ '--screen-ratio': width / height } as CSSProperties}>
                    <img src={'/' + path} width={width} height={height} alt={alt} loading="lazy" draggable="false" />
                  </span>
                </a>
              )
            })}
          </div>
        ))}
      </div>
      <figcaption>
        <div className="bank-caption-row">
          <strong className="bank-case-name">{slides[0].title}</strong>
          <div className="bank-controls" role="group" aria-label="Screenshot controls" hidden>
            {slides.map(({ name, title }, index) => (
              <button type="button" key={name} className="bank-dot" aria-label={`${index + 1} of ${slides.length}. ${title}`}
                data-title={title} aria-controls={id + '-' + name} aria-pressed={index === 0} />
            ))}
            <button type="button" className="bank-play" aria-label="Play slideshow">
              <LuPlay aria-hidden="true" /><LuPause aria-hidden="true" />
            </button>
            <button type="button" className="bank-expand" aria-label="Enlarge screenshot" aria-haspopup="dialog">
              <LuExpand aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="bank-notes" aria-live="polite" aria-atomic="true">
          {slides.map(({ name, note }, index) => (
            <p key={name} id={id + '-note-' + index} aria-hidden={index !== 0}>{note}</p>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
