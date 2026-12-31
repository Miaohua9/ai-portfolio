import { Fragment, type CSSProperties } from 'react'
import { groups, topics } from './sphere-topics.ts'

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

function accent(colour: string) {
  return { '--accent': colour } as CSSProperties
}

export function ResearchMap() {
  return (
    <figure className="ml-orb" aria-labelledby="ml-orb-title">
      <figcaption className="orb-head">
        <div>
          <h3 id="ml-orb-title">Machine Learning in Practice</h3>
          <div className="orb-hint" aria-hidden="true">
            <Icon path="M8 5.5C4.6 6.3 2 8.2 2 10.5c0 2 1.9 3.8 5 4.8m9-9.8c3.5.8 6 2.7 6 5 0 3-4.4 5.5-10 5.5m2.8-3L12 16l3.3 2.8 M12 8.5v3" />
            <span>Drag to rotate</span>
          </div>
        </div>
        <div className="orb-tools">
          <button className="orb-browse" type="button" aria-label={`Browse all ${topics.length} topics`}
            aria-controls="orb-index" aria-expanded="false">
            {topics.length} topics <Icon path="m6 9 6 6 6-6" />
          </button>
          <button className="orb-reset" type="button" aria-label="Reset view" title="Reset view">
            <Icon path="M3.5 4.5v5h5M4 9c1.5-4 6.2-6.4 10.5-5 4.5 1.4 7.1 6.3 5.7 10.7-1.5 4.5-6.3 7-10.8 5.6A8.5 8.5 0 0 1 4 15" />
          </button>
          <button className="orb-zoom" type="button" aria-label="Expand sphere" title="Expand sphere" aria-haspopup="dialog">
            <Icon path="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
            <Icon path="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4" />
          </button>
        </div>
      </figcaption>
      <div className="orb-body">
        <div className="orb-field" role="group" tabIndex={0} aria-label="Interactive 3D topic sphere" aria-describedby="orb-keys">
          <canvas aria-hidden="true" />
          <div className="orb-detail" hidden>
            <button className="orb-close" type="button" aria-label="Back to sphere" title="Back to sphere">
              <Icon path="M6 6l12 12M6 18L18 6" />
            </button>
            <h4 />
            <p />
          </div>
          <div className="orb-labels">
            {topics.map(topic => (
              <button className="orb-label" type="button" key={topic.id} data-topic={topic.id}
                style={accent(groups[topic.group].colour)} hidden>
                <span>{topic.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="orb-index" id="orb-index" aria-label="All topics" role="group" hidden>
          {groups.map((group, index) => (
            <section key={group.name} style={accent(group.colour)}>
              <h4>{group.name}</h4>
              {topics.filter(topic => topic.group === index).map(topic => (
                <button type="button" key={topic.id} data-find={topic.id}>{topic.name}</button>
              ))}
            </section>
          ))}
        </div>
      </div>
      <p className="orb-sr" id="orb-keys">
        Drag or use the arrow keys to turn the sphere. Choose a topic to read about it and explore its connections.
        Home resets the view. Escape returns to the sphere.
      </p>
      <div className="orb-sr" role="status" aria-atomic="true" />
      <dl className="orb-plain">
        {topics.map(topic => (
          <Fragment key={topic.id}>
            <dt>{topic.name}</dt>
            <dd>{topic.detail}</dd>
          </Fragment>
        ))}
      </dl>
    </figure>
  )
}
