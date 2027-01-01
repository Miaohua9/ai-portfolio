import { FaGithub, FaLinkedin } from 'react-icons/fa6'
import { SiGooglescholar } from 'react-icons/si'
import {
  LuActivity, LuArrowDown, LuArrowUp, LuArrowUpRight, LuChartPie, LuDatabase, LuMessagesSquare,
  LuAudioLines, LuBookOpenText, LuCpu, LuExpand, LuImagePlus, LuLayers,
  LuMapPin, LuMenu, LuMinimize2, LuNetwork, LuSatellite, LuScanSearch,
  LuChartNoAxesCombined, LuGitFork, LuSearch, LuShieldCheck, LuSlidersHorizontal, LuWaypoints, LuWorkflow, LuX,
  LuBox, LuMousePointerClick, LuPlug, LuScanLine,
  LuClipboardList, LuCodeXml, LuPanelsTopLeft, LuListChecks,
  LuMonitor, LuSmartphone, LuOrbit, LuChevronDown,
} from 'react-icons/lu'
import { about, aboutSummary, expertise, profile, projectGroups, projects, researchImpact } from './content.ts'
import { portfolioUrl, site } from '../site.mjs'
import { ResearchMap } from './ResearchMap.tsx'
import { BankAssistGallery } from './BankAssist.tsx'

const sections = ['Home', 'About', 'Expertise', 'Projects', 'Research']

export function Metadata() {
  const title = `${profile.name} — ${profile.roles[0]} | ${profile.degree}`
  const description = `Explore ${profile.name}’s work in generative AI, computer vision, data science and full stack development, from applied research to production-ready applications.`
  const cover = new URL('images/portfolio-card.png', site).href
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index,follow" />
      <link rel="canonical" href={portfolioUrl.href} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={portfolioUrl.href} />
      <meta property="og:image" content={cover} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${profile.name} — ${profile.roles[0]}`} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  )
}

function Header() {
  return (
    <header className="site-header">
      <div className="shell flex items-center justify-between">
        <a href="#home" className="monogram" aria-label={`${profile.initials}. ${profile.name} home`}>{profile.initials}<span>.</span></a>
        <button className="menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Menu">
          <LuMenu aria-hidden="true" /><LuX aria-hidden="true" />
        </button>
        <nav id="main-nav" aria-label="Main">
          {sections.map(name => (
            <a key={name} href={`#${name.toLowerCase()}`} aria-current={name === 'Home' ? 'location' : undefined}>{name}</a>
          ))}
          <a className="contact-link" href="#contact">Get in touch <LuArrowUpRight aria-hidden="true" /></a>
        </nav>
      </div>
    </header>
  )
}

function Profiles() {
  return (
    <div className="profiles flex items-center">
      <a href={profile.github} aria-label="GitHub" title="GitHub"><FaGithub aria-hidden="true" /></a>
      <a href={profile.linkedin} aria-label="LinkedIn" title="LinkedIn"><FaLinkedin aria-hidden="true" /></a>
      <a href={profile.scholar} aria-label="Google Scholar" title="Google Scholar"><SiGooglescholar aria-hidden="true" /></a>
    </div>
  )
}

function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="name">
      <canvas aria-hidden="true" className="wave" />
      <div className="shell hero-layout">
        <p className="location flex items-center justify-center gap-2"><LuMapPin aria-hidden="true" />{profile.location}</p>
        <h1 id="name">{profile.name}</h1>
        <p className="degree">{profile.degree}</p>
        <ul className="roles" aria-label="Professional focus">
          {profile.roles.map(role => <li key={role}>{role}</li>)}
        </ul>
        <p className="intro">{profile.introduction}</p>
        <div className="hero-actions flex items-center justify-center">
          <a className="primary" href="#projects">View projects <LuArrowDown aria-hidden="true" /></a>
          <Profiles />
        </div>
      </div>
    </section>
  )
}

const aboutIcons = {
  agents: (
    <>
      <g fill="#e4efff">
        <circle cx="16" cy="6" r="3.5" /><circle cx="6" cy="25" r="3.5" /><circle cx="26" cy="25" r="3.5" />
      </g>
      <path d="M16 10v6m-7 7 7-7 7 7M5 18a11 11 0 0 1 4-10m14 0a11 11 0 0 1 4 10M13 27h6" />
    </>
  ),
  research: (
    <>
      <path d="M4 11V6q0-2 2-2h5m10 0h5q2 0 2 2v5m0 10v5q0 2-2 2h-5m-10 0H6q-2 0-2-2v-5" />
      <path fill="#e4efff" d="M6 16q10-14 20 0-10 14-20 0Z" />
      <circle cx="16" cy="16" r="3" fill="white" />
    </>
  ),
  reliability: (
    <>
      <path d="M5 7a3 3 0 0 1 3-3h7l6 6v4M5 7v18q0 3 3 3h8M15 4v6h6M10 14h5m-5 5h3" />
      <circle cx="22" cy="21" r="6" fill="#e4efff" /><path d="m26.5 25.5 3 3" />
    </>
  ),
}

function emphasise(text: string, phrase: string) {
  const start = text.indexOf(phrase)
  if (start < 0) return text
  return <>{text.slice(0, start)}<strong>{phrase}</strong>{text.slice(start + phrase.length)}</>
}

function About() {
  const { headline, experience, introduction, strengths } = aboutSummary
  return (
    <section id="about" className="shell block-section" aria-labelledby="about-title">
      <h2 id="about-title">About Me</h2>
      <div className="about-summary">
        <div className="about-intro">
          <p className="about-lead">{emphasise(headline, experience)}</p>
          <p>{introduction}</p>
        </div>
        <ul className="about-strengths">
          {strengths.map(item => (
            <li key={item.id}>
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {aboutIcons[item.id]}
              </svg>
              <div>
                <h3>{item.title}</h3>
                <p>{'emphasis' in item ? emphasise(item.text, item.emphasis) : item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <details className="full-bio">
        <summary>
          <span>Read full bio</span><span>Hide full bio</span>
          <LuChevronDown aria-hidden="true" />
        </summary>
        <div className="biography">
          {about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </details>
    </section>
  )
}

type Topic = (typeof expertise)[number]['topics'][number]

function skillText(point: string, topic: Topic) {
  if (!('evidence' in topic)) return point
  const { skill, project } = topic.evidence
  const start = point.indexOf(skill)
  if (start === -1) return point
  return (
    <>
      {point.slice(0, start)}
      <a href={`#${project}`} aria-label={`${skill} — View project`}>{skill}</a>
      {point.slice(start + skill.length)}
    </>
  )
}

function Expertise() {
  return (
    <section id="expertise" className="block-section" aria-labelledby="expertise-title">
      <h2 id="expertise-title">How I Apply AI</h2>
      <div className="capabilities shell">
        {expertise.map(area => (
          <section key={area.id} className="expertise-area" id={area.id} aria-labelledby={area.id + '-title'}>
            <h3 id={area.id + '-title'}>{area.title}</h3>
            <p className="area-intro">{area.description}</p>
            <div className="topic-grid">
              {area.topics.map((topic, index) => (
                <div key={topic.title} className="topic">
                  <h4><span>{String(index + 1).padStart(2, '0')} — </span>{topic.title}</h4>
                  {'description' in topic && <p>{topic.description}</p>}
                  <ul>
                    {topic.points.map(point => <li key={point}>{skillText(point, topic)}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}

function Research() {
  const { paragraphs, citations, papers, hIndex, updated } = researchImpact
  const metrics = [
    { label: 'Citations', value: citations },
    { label: 'Peer-reviewed papers', value: papers },
    { label: 'h-index', value: hIndex },
  ]

  const date = new Date(updated).toLocaleDateString('en-AU', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
  return (
    <section id="research" className="shell block-section" aria-labelledby="research-title">
      <h2 id="research-title">Research and Innovations</h2>
      <div className="research-body">
        <div className="research-intro">
          {paragraphs.map(paragraph => <p className="research-copy" key={paragraph}>{paragraph}</p>)}
        </div>
        <div className="research-graphic"><ResearchMap /></div>
      </div>
      <div className="research-results">
        <dl className="research-metrics">
          {metrics.map(item => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="research-source">
          <a href={profile.scholar}>Google Scholar <LuArrowUpRight aria-hidden="true" /></a>
          <span>Updated <time dateTime={updated}>{date}</time></span>
        </div>
      </div>
    </section>
  )
}

type Project = typeof projects[number]

const viewIcons = { Desktop: LuMonitor, Mobile: LuSmartphone, Research: LuOrbit, Workflow: LuWorkflow }

function Evidence({ project }: { project: Project }) {
  const views = 'views' in project ? project.views : undefined
  if (project.slides) return <BankAssistGallery project={project} />
  return (
    <figure className={views && 'project-gallery'}>
      {views && (
        <div className="project-views" role="group" aria-label="Portfolio views" hidden>
          {views.map((view, index) => {
            const Icon = viewIcons[view.label]
            return (
              <button key={view.label} type="button" aria-pressed={index === 0}
                data-src={site.pathname + 'images/' + view.image} data-alt={view.alt}
                data-width={view.width} data-height={view.height} data-caption={view.caption}>
                <Icon aria-hidden="true" />{view.label}
              </button>
            )
          })}
        </div>
      )}
      <a className="diagram" href={`${site.pathname}images/${project.image}`} aria-label={`Enlarge ${project.title} figure`}>
        <img src={`/images/${project.image}`} alt={project.alt} width={project.width} height={project.height} loading="lazy" />
      </a>
      <figcaption><span aria-live={views && 'polite'}>{project.caption}</span><LuExpand aria-hidden="true" /></figcaption>
    </figure>
  )
}

const highlightIcons = {
  agents: LuWorkflow, speech: LuAudioLines, knowledge: LuBookOpenText, safety: LuShieldCheck,
  conversation: LuMessagesSquare, analytics: LuChartPie, backend: LuDatabase, observability: LuActivity,
  retrieval: LuSearch, entities: LuWaypoints, graphrag: LuGitFork, evaluation: LuChartNoAxesCombined,
  travelSearch: LuSearch, travelApi: LuPlug, itinerary: LuMapPin,
  diffusion: LuLayers, augmentation: LuImagePlus, sampling: LuSlidersHorizontal, detection: LuScanSearch,
  supervision: LuMousePointerClick, adaptation: LuSlidersHorizontal, segmentation: LuScanLine, mapping: LuBox,
  imagery: LuSatellite, distillation: LuNetwork, compression: LuMinimize2, edge: LuCpu,
  wound: LuScanSearch, tissue: LuLayers, imbalance: LuChartNoAxesCombined, boundaries: LuWaypoints,
  vision: LuLayers, perception: LuScanLine, serving: LuCpu, robotics: LuWorkflow,
  specifications: LuClipboardList, codex: LuCodeXml, architecture: LuPanelsTopLeft, verification: LuListChecks,
}

function TechnicalHighlights({ technology }: { technology: Project['technology'] }) {
  return (
    <div className="technical-highlights">
      <div className="technical-heading">
        <h4>Technical Highlights</h4>
        <div className="tech-stack">
          <strong>{technology.stackLabel}</strong>
          <ul role="list">
            {technology.stack.map(name => <li key={name}>{name}</li>)}
          </ul>
        </div>
      </div>
      <div className="technical-groups">
        {technology.groups.map(group => {
          const Icon = highlightIcons[group.id]
          return (
            <div key={group.id}>
              <h5><Icon aria-hidden="true" />{group.title}</h5>
              <ul>
                {group.points.map(point => <li key={point}>{point}</li>)}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const { subtitle, implementation, finding } = project
  const isML = project.group === 'machine-learning'
  const detailLink = project.link && project.linkLabel && (
    <a className="text-link" href={project.link} aria-label={`${project.linkLabel} — ${project.title}`}
       target={project.slides ? '_blank' : undefined} rel={project.slides ? 'noopener noreferrer' : undefined}>
      {project.linkLabel} <LuArrowUpRight aria-hidden="true" />
    </a>
  )
  const heading = (
    <div className="project-heading">
      <p className="eyebrow">{project.category}{project.status && <> <span>·</span> {project.status}</>}</p>
      <h3 id={`${project.id}-title`}>
        {project.title.split(/(\w+(?:-\w+)+)/).map((part, index) =>
          part.includes('-') ? <span key={index} className="whitespace-nowrap">{part}</span> : part
        )}
        {subtitle && <span className="project-subtitle"> {subtitle}</span>}
      </h3>
    </div>
  )
  return (
    <article className="project" id={project.id} aria-labelledby={`${project.id}-title`}>
      <div className="project-overview">
        {isML && heading}
        <Evidence project={project} />
        <div className="project-copy">
          {!isML && heading}
          <p>{project.summary}</p>
          {implementation && <p>{implementation}</p>}
          {finding && <p>{finding}</p>}
          {project.sourceLink ? (
            <div className="project-links">
              {detailLink}
              <a className="text-link" href={project.sourceLink} aria-label={`View source code — ${project.title}`}
                 target="_blank" rel="noopener noreferrer">
                View source code <LuArrowUpRight aria-hidden="true" />
              </a>
            </div>
          ) : detailLink}
        </div>
      </div>
      <TechnicalHighlights technology={project.technology} />
    </article>
  )
}

function Projects() {
  return (
    <section id="projects" className="block-section" aria-labelledby="projects-title">
      <div className="shell">
        <div className="projects-heading">
          <h2 id="projects-title">Featured Projects</h2>
          <div className="project-tabs" role="tablist" aria-label="Project categories" hidden>
            {projectGroups.map(group => (
              <button key={group.id} type="button" role="tab" id={`tab-${group.id}`} aria-controls={group.id}>
                {group.label}
              </button>
            ))}
          </div>
        </div>
        {projectGroups.map(group => (
          <div key={group.id} className="project-panel" id={group.id} aria-labelledby={`tab-${group.id}`}>
            <p className="project-group-name">{group.label}</p>
            {projects.filter(project => project.group === group.id).map(project => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        ))}
      </div>
      <dialog aria-labelledby="figure-title">
        <div className="figure-heading flex items-center justify-between gap-4">
          <p id="figure-title" />
          <button className="close-figure" aria-label="Close figure"><LuX aria-hidden="true" /></button>
        </div>
        <div className="figure-view" tabIndex={0} role="region" aria-label="Scrollable figure">
          <img alt="" />
        </div>
        <button className="zoom-figure">Zoom in</button>
      </dialog>
    </section>
  )
}

function Footer() {
  return (
    <footer id="contact">
      <div className="shell">
        <div className="contact flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2>Get in touch</h2>
            <p>For applied AI opportunities and research collaborations, reach me on LinkedIn.</p>
          </div>
          <a href={profile.linkedin} className="primary">Connect on LinkedIn <LuArrowUpRight aria-hidden="true" /></a>
        </div>
        <div className="footer-line flex items-center justify-between">
          <span>{profile.copyright}</span>
          <a href="#home" className="text-link">Back to top <LuArrowUp aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}

export function Portfolio() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Expertise />
        <Projects />
        <Research />
      </main>
      <Footer />
    </>
  )
}
