import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Search,
  Menu,
  Code2,
  X,
  House,
  Layers3,
  BookOpen,
  Orbit,
  Telescope,
  Network,
  ChevronDown,
  Mail,
} from 'lucide-react'
import { PROFILE, ACHIEVEMENTS, EXPERIENCE, CERTIFICATIONS } from '../src/data/portfolio'
import { studies, pathFor, otherWork, availability, type Study } from './work'
import { DownloadCV, Tools, Socials, CopyEmail, nav, type Panel } from './Tools'
import { Lab, Explorer } from './Lab'
import { Sound } from './Sound'
import { directRide } from './ride'
import { route, verdict, claims } from './scenarios'
const chapters = ['main', 'work', 'experience', 'contact']
const icons = [House, Layers3, BookOpen, Mail]
type Detail = 'projects' | 'experience' | 'claim' | 'routing' | 'mission'

function Details({ which, close }: { which: Detail; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="detail-heading"
      className="details"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal-body">
        <button className="icon close" onClick={close} aria-label="Close">
          <X />
        </button>
        <h2 id="detail-heading">
          {
            {
              projects: 'Project index',
              mission: 'Guide the airship',
              experience: 'Experience & education',
              claim: 'Check a claim',
              routing: 'Route a request',
            }[which]
          }
        </h2>
        {which === 'mission' ? (
          <Mission />
        ) : which === 'claim' || which === 'routing' ? (
          <Lab study={studies[which === 'claim' ? 0 : 1]} />
        ) : which === 'projects' ? (
          <>
            {studies.map((s) => (
              <a className="project" key={s.id} href={pathFor(s)}>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.summary}</p>
                </div>
                <span>Case study · {s.tags.join(' · ')}</span>
                <ArrowUpRight />
              </a>
            ))}
            {otherWork.map((p) => (
              <a key={p.name} className="project" href={p.url}>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                </div>
                <span>{p.stack}</span>
                <ArrowUpRight />
              </a>
            ))}
          </>
        ) : (
          <>
            <div>
              {EXPERIENCE.map((item, i) => (
                <article className="history" key={item.role}>
                  <span>{item.period}</span>
                  <div>
                    <h3>{item.role}</h3>
                    <p>{item.detail}</p>
                  </div>
                  <strong>
                    {['40% less deployment time', '20% training efficiency gain', '9.71/10 SGPA'][i]}
                  </strong>
                </article>
              ))}
            </div>
            <div id="wins">
              <h2>Hackathons</h2>
              <div className="wins">
                {ACHIEVEMENTS.map((a, i) => (
                  <div key={a.title}>
                    <b>{i === 1 ? 'Finalist' : a.metric}</b>
                    <h3>{a.title}</h3>
                    <p>{a.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <h3>Certifications</h3>
            {CERTIFICATIONS.map((c) => (
              <p key={c.title}>
                {c.title} · {c.issuer}
              </p>
            ))}
          </>
        )}
      </div>
    </dialog>
  )
}

function NavIcon({ index }: { index: number }) {
  const Icon = icons[index]
  return <Icon size={21} strokeWidth={1.55} />
}

function Mission() {
  const [sources, check] = useState([true, true, true])
  const [backup, connect] = useState(true)
  const [sent, send] = useState(false)
  const [decision] = verdict(2, sources)
  const delivery = route(1, [true, false, backup])
  const clear = decision === 'Contradicted'
  return (
    <div className="mission">
      <p>
        An airship is heading into a storm. The captain has an old report saying the northern pass is
        clear. Which reports should the observatory trust?
      </p>
      <div className="sources">
        {claims[2].evidence.map(([name, txt], i) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={sources[i]}
              onChange={() => {
                check((s) => s.map((v, j) => (i === j ? !v : v)))
                send(false)
              }}
            />
            <span>
              <b>{name}</b> {txt}
            </span>
          </label>
        ))}
        <output>
          {decision} · {clear ? 'Warn the captain' : 'Check the timing of each report'}
        </output>
      </div>
      <p>The primary text model failed. The router can retry on a second model that handles text.</p>
      <label className="backup">
        <input
          type="checkbox"
          checked={backup}
          onChange={() => {
            connect((v) => !v)
            send(false)
          }}
        />
        Backup online
      </label>
      <button className="btn" onClick={() => send(true)}>
        Send report <ArrowRight size={18} />
      </button>
      {sent && (
        <p role="status">
          <strong>{delivery.title}.</strong>{' '}
          {delivery.target === undefined
            ? 'No report arrived. Restore the backup and try again.'
            : clear
              ? 'The captain turns south. The airship lands safely at the harbor.'
              : 'The captain holds position. Check the latest reports and try again.'}
        </p>
      )}
      <p>
        <small>Fictional scenario using the same local logic as the two project demos.</small>
      </p>
    </div>
  )
}

function Art({ name }: { name: string }) {
  const foreground = name === 'voyager'
  const first = foreground || name === 'horizon'
  return (
    <img
      className={'art ' + name}
      alt=""
      width={foreground ? 1254 : 1672}
      height={foreground ? 1254 : 941}
      src={'/' + name + '.webp'}
      sizes={foreground ? '(max-width:700px) 360px, 45vw' : '(max-width:700px) 500px, 100vw'}
      srcSet={
        foreground
          ? '/voyager-small.webp 768w, /voyager.webp 1254w'
          : `/${name}-small.webp 1024w, /${name}.webp 1672w`
      }
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'low'}
    />
  )
}

function Story({
  show,
  current,
  change,
}: {
  show: (which: Detail) => void
  current: number
  change: (i: number) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => directRide(root.current!, change), [change])
  return (
    <div className="ride" data-chapter={current} ref={root}>
      <section id="main" className="page" aria-label="Introduction">
        <div className="spread cover">
          <Art name="horizon" />
          <div className="ledge">
            <picture>
              <source media="(max-width: 700px)" srcSet="/voyager-small.webp" />
              <Art name="voyager" />
            </picture>
            <span />
          </div>
          <div className="identity">
            <h1>
              <picture>
                <source media="(max-width: 700px)" srcSet="/wordmark-small.webp" />
                <img width="1500" height="500" fetchPriority="high" src="/wordmark.webp" alt="Om Apar" />
              </picture>
            </h1>
            <p className="role">AI/ML Engineer</p>
            <p className="intro">
              I build AI that checks evidence and keeps working when a model fails.
            </p>
          </div>
          <a href="#work" className="down">
            Scroll to explore
            <ChevronDown size={22} />
          </a>
        </div>
      </section>
      <section id="work" className="page" aria-label="Selected work">
        <div className="spread projects">
          <Art name="gallery" />
          <div className="gallery-body">
            <h2>Selected work</h2>
            <div className="index">
              {studies.map((study, i) => (
                <article key={study.id} className="plaque">
                  <div className="insignia">{i === 0 ? <Telescope /> : <Network />}</div>
                  <h3>{i === 0 ? 'Claim verification' : 'Distributed inference'}</h3>
                  <p>
                    {i === 0
                      ? 'I compare text and images across sources before a language model explains the verdict.'
                      : 'I route requests to compatible models and retry on another worker if the first fails.'}
                  </p>
                  <div className="choices">
                    <button className="action" onClick={() => show(i === 0 ? 'claim' : 'routing')}>
                      Try demo
                    </button>
                    <a className="under" href={pathFor(study)}>
                      Case study <ArrowUpRight size={16} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
            <div className="more">
              <button className="under" onClick={() => show('projects')}>
                All projects <ArrowUpRight size={15} />
              </button>
              <button className="under" onClick={() => show('mission')}>
                <Orbit size={17} /> Guide the airship
              </button>
            </div>
          </div>
          <a className="down" href="#experience">
            My journey <ChevronDown size={20} />
          </a>
        </div>
      </section>
      <section id="experience" className="page" aria-label="Experience">
        <span id="about" />
        <div className="spread journal">
          <Art name="logbook" />
          <div className="log">
            <span className="location">Pune, India</span>
            <h2>My journey</h2>
            <p>
              I’m Om, a computer science student graduating in 2027. My first ML internship focused on
              training models more efficiently. My next one took me into deployment.
            </p>
            <p>
              At AICTE–Edu Skills, I cut deployment time by 40% with Docker and CI/CD. I also reached the
              Smart India Hackathon finals and placed in the top five at IIT Bombay’s hackathon.
            </p>
            <div className="choices">
              <button className="action" onClick={() => show('experience')}>
                My experience
              </button>
              <a className="under" href="#contact">
                Contact me <ArrowDown size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section id="contact" className="page" aria-label="Contact">
        <div className="spread harbor-page">
          <Art name="harbor" />
          <div className="outro">
            <p className="location">{availability}</p>
            <h2>Let’s talk</h2>
            <div className="email">
              <a href={'mailto:' + PROFILE.email}>{PROFILE.email}</a>
              <CopyEmail />
            </div>
            <div className="choices">
              <DownloadCV />
              <a className="under" href="#main">
                Back to the start <ArrowUp size={17} />
              </a>
            </div>
            <Socials />
          </div>
        </div>
      </section>
      <canvas className="passage" aria-hidden="true" />
      <div className="links">
        <Socials />
      </div>
    </div>
  )
}
function CaseStudy({ project: p }: { project: Study }) {
  const other = studies.find((s) => s !== p)!
  return (
    <div className="wrap study">
      <a href="/#work" className="text-link">
        <ArrowLeft size={18} />
        All work
      </a>
      <h1>{p.title}</h1>
      <p className="summary">{p.summary}</p>
      <div className="tags">
        {p.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <a className="btn" href={p.repo}>
        <Code2 size={18} />
        View on GitHub <ArrowUpRight size={16} />
      </a>
      <div className="prose">
        <h2>My contribution</h2>
        <p>{p.contribution}</p>
      </div>
      <Explorer study={p} />
      <Lab standalone study={p} />
      <div className="prose">
        <h2>Design decision</h2>
        <p>{p.decision}</p>
        <h2>What can go wrong</h2>
        <p>{p.limitation}</p>
        <h2>What the system returns</h2>
        <p>{p.result}</p>
        <a className="text-link" href={p.repo + '/blob/main/' + p.reference}>
          {p.referenceLabel} <ArrowUpRight size={18} />
        </a>
      </div>
      <a className="project" href={pathFor(other)}>
        <h3>Next case study</h3>
        <span>{other.title}</span>
        <ArrowUpRight />
      </a>
    </div>
  )
}

export function Portfolio({ project }: { project?: Study }) {
  const [panel, open] = useState<Panel | null>(null)
  const [current, change] = useState(project ? 1 : 0)
  const [detail, show] = useState<Detail | null>(null)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!document.querySelector('.details[open]'))
          open((old) => (old === 'search' ? null : 'search'))
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className={project ? 'reader-head' : 'sky-head'}>
        <div className="wrap bar">
          <a className="brand" href={project ? '/' : '#main'} aria-label="Om Apar home">
            <img src="/mark.svg" alt="" width="62" height="55" /> <span>Om Apar</span>
          </a>
          {!project && (
            <div className="quick">
              <button onClick={() => show('projects')}>Project index</button>
              <i />
              <button onClick={() => open('recruiter')}>Recruiter view</button>
              <i />
              <DownloadCV />
            </div>
          )}
          <nav aria-label="Portfolio">
            {nav.map((n, i) => (
              <a
                key={n}
                aria-current={!project && current === i ? 'location' : undefined}
                href={'/#' + chapters[i]}
              >
                {!project && <NavIcon index={i} />}
                {n}
              </a>
            ))}
          </nav>
          <div className="tools">
            {!project && <Sound chapter={current} />}
            <button
              className="find"
              title="Search portfolio (Ctrl or ⌘ + K)"
              aria-label="Search portfolio"
              onClick={() => open('search')}
            >
              <Search size={18} />
            </button>
            <DownloadCV />
            <button className="menu" aria-label="Menu" onClick={() => open('menu')}>
              <Menu />
            </button>
          </div>
        </div>
      </header>

      <main id={project ? 'main' : undefined}>
        {project ? (
          <CaseStudy project={project} />
        ) : (
          <Story show={show} current={current} change={change} />
        )}
      </main>
      {project && (
        <footer className="plain" id="contact">
          <div className="wrap">
            <div className="availability">
              <i />
              {availability}
            </div>
            <h2>Let’s work together.</h2>
            <div className="email">
              <a href={'mailto:' + PROFILE.email}>{PROFILE.email}</a>
              <CopyEmail />
            </div>
            <div className="end">
              <Socials />
              <DownloadCV />
              <a href="#main" className="text-link">
                Back to top <ArrowUp size={16} />
              </a>
            </div>
          </div>
        </footer>
      )}
      {detail && <Details which={detail} close={() => show(null)} />}
      {panel && <Tools key={panel} panel={panel} close={() => open(null)} open={open} />}
    </>
  )
}
