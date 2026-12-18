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
  RefreshCcw,
  Mail,
} from 'lucide-react'
import { PROFILE, ACHIEVEMENTS, EXPERIENCE, CERTIFICATIONS } from '../src/data/portfolio'
import { studies, pathFor, otherWork, availability, type Study } from './work'
import { DownloadCV, Tools, Socials, CopyEmail, nav, type Panel } from './Tools'
import { Lab, Explorer } from './Lab'
import { Sound } from './Sound'
import { directRide } from './ride'
import { route, verdict, claims } from './scenarios'
const chapterNav = ['', 'Story', 'Work', 'Work', '', 'Experience', 'Contact']
type Detail = 'projects' | 'experience' | 'claim' | 'routing'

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
              projects: 'More projects',
              experience: 'Experience & education',
              claim: 'Check a claim',
              routing: 'Route a request',
            }[which]
          }
        </h2>
        {which === 'claim' || which === 'routing' ? (
          <Lab study={studies[which === 'claim' ? 0 : 1]} />
        ) : which === 'projects' ? (
          <>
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

function Art({ name, alt = '' }: { name: string; alt?: string }) {
  return (
    <img
      className={'print ' + name}
      alt={alt}
      width={name === 'rider' ? 1536 : 1672}
      height={name === 'rider' ? 1024 : 941}
      src={'/' + name + '.webp'}
      srcSet={
        '/' + name + '-small.webp 930w, /' + name + '.webp ' + (name === 'rider' ? 1536 : 1672) + 'w'
      }
      sizes="(max-width: 650px) 440px, 100vw"
      loading={name === 'rider' ? 'eager' : 'lazy'}
      fetchPriority={name === 'rider' ? 'high' : 'low'}
    />
  )
}

function Story({
  recruiter,
  current,
  change,
}: {
  recruiter: () => void
  current: number
  change: (i: number) => void
}) {
  const [detail, show] = useState<Detail | null>(null)
  const [trust, choose] = useState<boolean | null>(null)
  const [sources, select] = useState([false, true, true])
  const [backup, connect] = useState(true)
  const [decision] = verdict(2, sources)
  const delivery = route(1, [true, false, backup])
  const answered = delivery.target !== undefined
  const verified = decision === 'Contradicted'
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => directRide(root.current!, change), [change])
  function reset() {
    choose(null)
    select([false, true, true])
    connect(true)
  }
  return (
    <div ref={root} className="ride" data-chapter={current}>
      <section className="page" id="main" aria-label="Introduction">
        <div className="spread cover">
          <h1 aria-label="Om Apar">
            <svg viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
              <text x="-4" y="233" textLength="993" lengthAdjust="spacingAndGlyphs">
                OM APAR
              </text>
            </svg>
          </h1>
          <div className="portrait">
            <Art name="rider" />
          </div>
          <div className="bio">
            <p className="location">
              <i />
              Pune, India
            </p>
            <h2>AI/ML Engineer</h2>
            <p>I’m Om. I build AI that checks claims and keeps working when a model fails.</p>
            <a className="go" href="#story">
              Start the story <ArrowDown size={19} />
            </a>
            <div className="bio-links">
              <Socials />
              <button onClick={recruiter}>
                Recruiter view <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
          <a className="seal" aria-label="Scroll to ride ✦ Scroll to ride ✦" href="#story">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path id="round" d="M60 60 m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0" />
              </defs>
              <text>
                <textPath href="#round" textLength="289">
                  SCROLL TO RIDE ✦ SCROLL TO RIDE ✦{' '}
                </textPath>
              </text>
            </svg>
            <ArrowDown size={52} strokeWidth={2.5} />
          </a>
        </div>
      </section>
      <section className="page" id="story" aria-label="Last Ride Home">
        <div className="spread storm-page">
          <Art name="storm" alt="At the handlebars, facing the steel bridge in a midnight downpour." />
          <div className="rain" />
          <div className="title-block">
            <span className="stamp">A fictional ride through my work</span>
            <h2>
              Last ride
              <br />
              home
            </h2>
          </div>
          <div className="post">
            <span className="mono">11:42 pm / Forwarded</span>
            <h3>“The bridge is open. Take the shortcut.”</h3>
            <p>
              You promised your sister you’d be home for her birthday. Three friends send the same photo.
              Would you trust it?
            </p>
            <div className="actions">
              <a
                href="#work"
                className="go"
                onClick={() => {
                  choose(false)
                  select([false, true, true])
                }}
              >
                Check it <ArrowRight size={17} />
              </a>
              <a
                href="#work"
                className="under"
                onClick={() => {
                  choose(true)
                  select([true, true, true])
                }}
              >
                Trust the photo
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="page" id="work" aria-label="Claim verification">
        <div className="spread evidence">
          <div className="flood">
            <Art name="crossing" alt="Floodwater reaches the closed bridge." />
            <strong>
              Flash
              <br />
              flood.
            </strong>
          </div>
          <div className="file">
            <span className="stamp">11:43 pm / Claim verification</span>
            <h2>
              {trust === true ? 'Look again.' : trust === false ? 'Good call.' : 'One photo.'}
              <br />
              Wrong year.
            </h2>
            <p>
              The photo is real. All three posts trace back to last summer. My verifier weighs sources
              before a model writes the explanation.{' '}
              {sources[0]
                ? 'Exclude the old photo to check tonight’s reports.'
                : 'Try including the old photo.'}
            </p>
            <div className="sources">
              {claims[2].evidence.map(([name, text], i) => (
                <label key={name}>
                  <input
                    type="checkbox"
                    checked={sources[i]}
                    onChange={() => select((s) => s.map((v, j) => (i === j ? !v : v)))}
                  />
                  <span>
                    <b>{name}</b> {text}
                  </span>
                </label>
              ))}
              <output aria-live="polite">
                {decision} <b>{verified ? 'Bridge closed' : 'Hold the message'}</b>
              </output>
            </div>
            <div className="actions">
              <a className="go" href="#inference">
                {verified ? 'Send the warning' : 'Send status'} <ArrowDown size={18} />
              </a>
              <a className="under" href={pathFor(studies[0])}>
                Case study <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="page" id="inference" aria-label="Distributed inference">
        <div className="spread outage">
          <div className="dispatch">
            <span className="stamp">11:44 pm / Distributed inference</span>
            <h2>Model offline.</h2>
            <p>
              Your friends need an update, but the text worker fails. My router retries on another model
              that can handle text.
            </p>
            <div className="actions">
              <button className="go" aria-pressed={!backup} onClick={() => connect((v) => !v)}>
                {backup ? 'Cut the backup' : 'Restore backup'}
              </button>
              <a className="under" href={pathFor(studies[1])}>
                Case study <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
          <div className={'circuit ' + (answered ? 'live' : 'cut')}>
            <svg viewBox="0 0 500 340" aria-hidden="true">
              <path
                d="M18 175H115L210 80H454M115 175L210 270H454"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
              />
              <path
                className="wire"
                d="M18 175H115L210 270H454"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
              />
              <g stroke="currentColor" strokeWidth="6" fill="#181714">
                <circle cx="115" cy="175" r="15" />
                <circle cx="454" cy="270" r="15" />
                <path stroke="#ff4727" d="M436 62l36 36m0-36-36 36" />
              </g>
              <text x="205" y="51">
                Text worker / failed
              </text>
              <text x="205" y="240">
                Backup / {backup ? 'online' : 'offline'}
              </text>
            </svg>
            <output aria-live="polite">
              <b>{delivery.title}</b>
              {!answered
                ? 'Message unsent. No model available.'
                : verified
                  ? '“Bridge closed. Wait for the all-clear.”'
                  : '“Can’t confirm the crossing. Wait.”'}
            </output>
            <a href="#dawn" className="under">
              See what happens <ArrowDown size={18} />
            </a>
          </div>
        </div>
      </section>
      <section className="page" id="dawn" aria-label="The ride home">
        <div className="spread sunrise">
          <Art name="home" alt="The rider follows the hillside road above Pune at sunrise." />
          <div className="ending">
            <span className="stamp">6:10 am / Pune</span>
            <h2>{!answered ? 'No reply.' : verified ? 'Message received.' : 'Still unsure.'}</h2>
            <p>
              {!answered
                ? 'With no reply, you wait at the tea stall for the roads to reopen.'
                : verified
                  ? 'You share the warning with your friends and wait out the storm together.'
                  : 'The sources don’t settle it. You wait for the morning bulletin.'}{' '}
              At dawn the hill road opens. Your sister saved you the first slice.
            </p>
            <div className="actions">
              <a href="#experience" className="go">
                Meet the engineer <ArrowDown size={18} />
              </a>
              <a href="#story" className="under" onClick={reset}>
                <RefreshCcw size={15} /> Replay
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="page" id="experience" aria-label="About and experience">
        <span id="about" />
        <div className="spread credits">
          <div className="headshot">
            <Art name="rider" />
          </div>
          <div className="credit-copy">
            <span className="stamp">Behind the ride</span>
            <h2>I’m Om Apar.</h2>
            <p>
              I’m a computer science student in Pune, graduating in 2027. I’m interested in what happens
              after a model leaves the notebook.
            </p>
            <p>
              The ride combines two separate projects in a browser simulation. Explore the code and try
              each system on its own.
            </p>
            <div className="index">
              {studies.map((s, i) => (
                <div key={s.id}>
                  <a href={pathFor(s)}>
                    {s.title} <ArrowUpRight size={17} />
                  </a>
                  <button onClick={() => show(i === 0 ? 'claim' : 'routing')}>Try demo</button>
                </div>
              ))}
              <div>
                <button onClick={() => show('projects')}>
                  More projects <ArrowUpRight size={17} />
                </button>
              </div>
            </div>
            <p>
              At AICTE–Edu Skills, I cut deployment time by 40% with Docker and CI/CD. I also reached the
              Smart India Hackathon finals.
            </p>
            <div className="actions">
              <button className="go" onClick={() => show('experience')}>
                My experience <ArrowUpRight size={18} />
              </button>
              <a href="#contact" className="under">
                Contact <ArrowDown size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="page" id="contact" aria-label="Contact">
        <div className="spread final">
          <p>{availability}</p>
          <h2>Let’s talk.</h2>
          <div className="email">
            <a href={'mailto:' + PROFILE.email}>
              <Mail />
              {PROFILE.email}
            </a>
            <CopyEmail />
          </div>
          <div className="actions">
            <DownloadCV />
            <Socials />
          </div>
          <a href="#main" className="under" onClick={reset}>
            Back to the cover <ArrowUp size={17} />
          </a>
        </div>
      </section>
      {detail && <Details which={detail} close={() => show(null)} />}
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
  const [current, change] = useState(project ? 2 : 0)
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
      <header className={project ? 'reader-head' : current === 0 ? 'day' : 'rolling'}>
        <div className="wrap bar">
          <a className="brand" href={project ? '/' : '#main'} aria-label="Om Apar home">
            <img src="/mark.svg" alt="" width="83" height="42" />
          </a>
          <nav>
            {nav.map((n) => (
              <a
                key={n}
                aria-current={chapterNav[current] === n ? 'location' : undefined}
                href={'/#' + n.toLowerCase()}
              >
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
          <Story recruiter={() => open('recruiter')} current={current} change={change} />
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
      {panel && <Tools key={panel} panel={panel} close={() => open(null)} open={open} />}
    </>
  )
}
