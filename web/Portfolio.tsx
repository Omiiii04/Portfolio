import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Wrench,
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
  ChevronUp,
  Mail,
} from 'lucide-react'
import { PROFILE, SKILL_GROUPS, ACHIEVEMENTS, EXPERIENCE, CERTIFICATIONS } from '../src/data/portfolio'
import { studies, pathFor, otherWork, availability, type Study } from './work'
import { DownloadCV, Tools, Socials, CopyEmail, type Panel } from './Tools'
import { Lab, Explorer } from './Lab'
import { Sound } from './Sound'
import { directRide } from './ride'
import { route, verdict, claims } from './scenarios'
import { chapters, courses } from './chapters'
const icons = [House, Layers3, Wrench, BookOpen, Mail]
type Detail = 'about' | 'projects' | 'experience' | 'claim' | 'routing' | 'mission'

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
              about: 'About Om',
              projects: 'Project index',
              mission: 'Guide the airship',
              experience: 'Experience & education',
              claim: 'Check a claim',
              routing: 'Route a request',
            }[which]
          }
        </h2>
        {which === 'about' ? (
          <>
            <h3>{PROFILE.name} · AI/ML Engineer</h3>
            {PROFILE.aboutParagraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <p>{availability}. Based in Pune, India.</p>
            <Socials />
          </>
        ) : which === 'mission' ? (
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
        clear. Which reports should the crew trust?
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

const kit = SKILL_GROUPS.map((group) => ({
  ...group,
  items: [
    ...group.items,
    ...(group.title === 'Tools and MLOps'
      ? ['GitHub', 'WSL', 'Conda', 'VS Code', 'LM Studio', 'Ollama']
      : group.title === 'ML and data'
        ? ['Machine learning', 'Generative AI']
        : []),
  ],
}))

function PageTurns() {
  return (
    <div className="turns" role="group" aria-label="Page controls">
      <button data-step="-1" aria-label="Previous page"><ChevronUp /></button>
      <span />
      <button data-step="1" aria-label="Next page"><ChevronDown /></button>
    </div>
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
  useLayoutEffect(() => directRide(root.current!, change), [change])
  return (
    <div className="ride" data-chapter={current} ref={root}>
      <div className="world" aria-hidden="true">
        {chapters.map((c, i) => (
          <img
            key={c.id}
            className="vista"
            alt=""
            src={'/' + c.art + '.webp'}
            srcSet={`/${c.art}-small.webp 1024w, /${c.art}.webp 1672w`}
            sizes={i ? '100vw' : '(orientation: portrait) 160vh, 100vw'}
            fetchPriority={i ? 'low' : 'high'}
          />
        ))}
        <div className="distance" />
        <div className="signal">
          <div className="light" />
          <div className="trail" />
          <div className="beacon">
            {Array.from({ length: 26 }, (_, i) => (
              <i key={i} style={{
                rotate: i * 137.5 + 'deg',
                height: 32 + (i * 23) % 68 + '%',
                animationDelay: 0.71 + (i % 5) * 0.023 + 's',
              }} />
            ))}
          </div>
        </div>
        <div className="rampart" />
        <canvas className="actor" />
        <div className="cinders">
          {Array.from({ length: 22 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 47) % 100) + '%',
                bottom: ((i * 31) % 70) + '%',
                animationDelay: -i * 0.82 + 's',
                animationDuration: 4 + (i % 6) + 's',
              }}
            />
          ))}
        </div>
      </div>
      <section id="main" className="page" aria-label="Introduction">
        <div className="spread cover">
          <div className="identity">
            <h1>
              <img src="/heading.webp" alt="Om Apar" fetchPriority="high" />
            </h1>
            <p className="role">AI/ML Engineer</p>
            <p className="intro">
              {`I’m ${PROFILE.name}. I build AI systems that verify claims and route requests across models.`}
            </p>
          </div>
          <a href="#work" className="down">
            Scroll to explore <ChevronDown />
          </a>
        </div>
      </section>
      <section id="work" className="page" aria-label="Projects">
        <div className="spread projects">
          <div className="gallery-body">
            <h2>Selected projects</h2>
            <div className="index">
              {studies.map((study, i) => (
                <article key={study.id} className="plaque" data-entry>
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
                <Orbit size={17} />
                Guide the airship
              </button>
            </div>
          </div>
          <PageTurns />
          <a className="down" href="#skills">
            Skills
            <ChevronDown />
          </a>
        </div>
      </section>
      <section className="page" id="skills" aria-label="Technical skills">
        <div className="spread toolkit">
          <div className="fieldbook">
            <h2>Technical skills</h2>
            <dl>
              {kit.map((g) => (
                <div key={g.title} data-entry>
                  <dt>{g.title}</dt>
                  <dd>{g.items.join(' · ')}</dd>
                </div>
              ))}
            </dl>
            <section id="certifications" data-entry>
              <h3>
                <a href="#certifications">Certifications</a>
              </h3>
              {CERTIFICATIONS.map((c) => (
                <p key={c.title}>
                  <strong>
                    {c.title.startsWith('Supervised')
                      ? 'Supervised Machine Learning — Regression & Classification'
                      : c.title}
                  </strong>{' '}
                  · {c.issuer}
                </p>
              ))}
            </section>
          </div>
          <PageTurns />
          <a className="down" href="#experience">
            Experience
            <ChevronDown />
          </a>
        </div>
      </section>
      <section className="page" id="experience" aria-label="Experience">
        <div className="spread journal">
          <div className="fieldbook">
            <h2>Experience</h2>
            {EXPERIENCE.slice(0, 2).map((x) => (
              <article key={x.role} data-entry>
                <h4>{x.role}</h4>
                <small>{x.period}</small>
                <p>{x.detail}</p>
              </article>
            ))}
            <section id="education" data-entry>
              <h3>
                <a href="#education">Education</a>
              </h3>
              <p>
                {EXPERIENCE[2].role} · 2023–2027 · <strong>9.71/10 SGPA</strong>
              </p>
            </section>
            <section id="coursework" data-entry>
              <h3>
                <a href="#coursework">Coursework</a>
              </h3>
              <p>{courses.join(' · ')}</p>
            </section>
            <section id="achievements" data-entry>
              <h3>
                <a href="#achievements">Achievements</a>
              </h3>
              <p>SGPA above 9.5 throughout my undergraduate studies.</p>
              <ul>
                {ACHIEVEMENTS.map((a) => (
                  <li key={a.title}>
                    <strong>{a.title}</strong> · {a.metric === 'SIH' ? '' : a.metric + ' · '}
                    {a.detail}
                  </li>
                ))}
              </ul>
            </section>
            <button className="under" onClick={() => show('experience')}>
              My experience <ArrowUpRight size={15} />
            </button>
          </div>
          <PageTurns />
          <a className="down" href="#contact">
            Contact
            <ChevronDown />
          </a>
        </div>
      </section>
      <section id="contact" className="page" aria-label="Contact">
        <div className="spread harbor-page">
          <div className="outro">
            <h2>Let’s talk</h2>
            <p className="location">{availability}</p>
            <div className="email">
              <a href={'mailto:' + PROFILE.email}><Mail size={20} />{PROFILE.email}</a>
              <CopyEmail />
            </div>
            <div className="choices">
              <Socials profilesOnly />
              <DownloadCV />
            </div>
            <a className="under" href="#main">
              Back to the start <ArrowUp size={17} />
            </a>
          </div>
        </div>
      </section>
      <span className="sr" aria-live="polite" data-announcement />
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
    function follow() {
      if (!project && location.hash === '#about') show('about')
      else show(null)
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [project])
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
            <div className="command">
              <a href="#about">About</a>
              <a href="#achievements">Achievements</a>
              <button onClick={() => open('recruiter')}>Recruiter view</button>
            </div>
          )}
          <nav aria-label="Portfolio">
            {chapters.map(({ name: n, id }, i) => (
              <a
                key={n}
                aria-current={!project && current === i ? 'location' : undefined}
                href={'/#' + id}
              >
                {!project && <NavIcon index={i} />}
                {n}
              </a>
            ))}
          </nav>
          <div className="tools">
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
          {!project && (
            <div className="links">
              <Socials />
              <Sound chapter={current} />
            </div>
          )}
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
      {detail && (
        <Details
          which={detail}
          close={() => {
            if (detail === 'about' && location.hash === '#about')
              history.replaceState(null, '', location.pathname + location.search)
            show(null)
          }}
        />
      )}
      {panel && <Tools key={panel} panel={panel} close={() => open(null)} open={open} />}
    </>
  )
}
