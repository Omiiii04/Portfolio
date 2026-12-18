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
  ChevronDown,
  Mail,
} from 'lucide-react'
import { PROFILE, ACHIEVEMENTS, EXPERIENCE, CERTIFICATIONS } from '../src/data/portfolio'
import { studies, pathFor, otherWork, availability, type Study } from './work'
import { DownloadCV, Tools, Socials, CopyEmail, nav, type Panel } from './Tools'
import { Lab, Explorer } from './Lab'
import { playStory } from './flight'

const chapters = [
  ['main', 'sky', 'Introduction'],
  ['about', 'origin', 'First experiments'],
  ['osint', 'evidence', 'Claim verification'],
  ['inference', 'route', 'Model routing'],
  ['experience', 'lab', 'Experience'],
  ['contact', 'night', 'Contact'],
]
const chapterNav = ['', 'About', 'Work', 'Work', 'Experience', 'Contact']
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
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => playStory(root.current!, change), [change])
  const parts = [
    <>
      <h1>
        <span>Hey, I’m</span>Om Apar<span className="period">.</span>
      </h1>
      <p className="role">AI/ML engineer based in Pune, India.</p>
      <p className="byline">
        I build systems that check claims and keep AI running when a model goes offline.
      </p>
      <div className="actions">
        <a className="btn primary" href="#about">
          Start my story <ArrowDown size={18} />
        </a>
        <button className="soft" onClick={recruiter}>
          Recruiter view <ArrowUpRight size={17} />
        </button>
      </div>
    </>,
    <>
      <span className="script">How I got here</span>
      <h2>A passenger list and a question.</h2>
      <p>
        Could I predict who survived the Titanic? I tested classifiers on passenger data. Then I started
        wondering what happens when the data itself is wrong.
      </p>
      <div className="actions">
        <a className="btn primary" href={otherWork[2].url}>
          See the notebook <ArrowUpRight size={17} />
        </a>
        <button className="soft" onClick={() => show('projects')}>
          More projects <ArrowRight size={16} />
        </button>
      </div>
    </>,
    <>
      <span className="script">Claim verification</span>
      <h2>Three sources. Two stories.</h2>
      <p>
        A model can make either side sound convincing. I built a system that reads text and images,
        weighs the evidence and decides on a verdict before an AI explains it.
      </p>
      <div className="actions">
        <button className="btn primary" onClick={() => show('claim')}>
          Try a claim <ArrowRight size={18} />
        </button>
        <a className="soft" href={pathFor(studies[0])}>
          Read case study <ArrowUpRight size={17} />
        </a>
      </div>
    </>,
    <>
      <span className="script">Distributed inference</span>
      <h2>What if the model goes offline?</h2>
      <p>
        Even a good answer is useless if it never arrives. I built a router that finds the right worker
        for a request and tries another compatible one if the first fails.
      </p>
      <div className="actions">
        <button className="btn primary" onClick={() => show('routing')}>
          Take one offline <ArrowRight size={18} />
        </button>
        <a className="soft" href={pathFor(studies[1])}>
          Read case study <ArrowUpRight size={17} />
        </a>
      </div>
    </>,
    <>
      <span className="script">Beyond the notebook</span>
      <h2>Making it work for a team.</h2>
      <p>
        At AICTE–Edu Skills, I cut deployment time by 40% with Docker and CI/CD. I also reached the Smart
        India Hackathon finals and placed in the top five at IIT Bombay’s hackathon.
      </p>
      <div className="actions">
        <button className="btn primary" onClick={() => show('experience')}>
          My experience <ArrowRight size={18} />
        </button>
        <button className="soft" onClick={() => show('projects')}>
          More projects <ArrowUpRight size={17} />
        </button>
      </div>
    </>,
    <>
      <span className="script">Back in Pune</span>
      <h2>What shall we build next?</h2>
      <p>
        I graduate in 2027. I’m looking for AI/ML internships and full-time roles where I can take a
        model from a notebook to real users.
      </p>
      <div className="email">
        <a href={'mailto:' + PROFILE.email}>
          <Mail size={20} />
          {PROFILE.email}
        </a>
        <CopyEmail />
      </div>
      <div className="actions">
        <DownloadCV />
        <button className="soft" onClick={recruiter}>
          Recruiter view <ArrowUpRight size={17} />
        </button>
      </div>
    </>,
  ]
  return (
    <div className="journey" ref={root}>
      {chapters.map(([id, scene, title], i) => (
        <section key={id} id={id} className={'frame scene-' + scene} aria-label={title}>
          {i === 2 && <span id="work" />}
          <div className="art" aria-hidden="true">
            <img
              className="landscape"
              src={'/' + scene + '.webp'}
              srcSet={'/' + scene + '-small.webp 1152w, /' + scene + '.webp 1920w'}
              sizes="(max-width:760px) 530px, 100vw"
              loading={i <= current + 1 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              alt=""
            />
          </div>
          <div className="wrap narration">
            <div className="lines">{parts[i]}</div>
          </div>
        </section>
      ))}
      <canvas className="flight" aria-hidden="true" />
      <div className="hud wrap">
        <Socials />
        <a className="next" href={'#' + chapters[(current + 1) % chapters.length][0]}>
          {current === 5 ? (
            <>
              <ArrowUp size={17} />
              <span>Back to start</span>
            </>
          ) : (
            <>
              <span>Scroll to {current === 0 ? 'begin' : 'continue'}</span>
              <ChevronDown size={18} />
            </>
          )}
        </a>
        <div className="progress" role="group" aria-label="Story chapters">
          <span>0{current + 1}</span>
          <div>
            {chapters.map(([id, , title], i) => (
              <a
                key={id}
                href={'#' + id}
                aria-label={title}
                title={title}
                aria-current={current === i ? 'step' : undefined}
              />
            ))}
          </div>
          <span>06</span>
        </div>
      </div>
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
      <header className={project ? 'reader-head' : current === 0 ? 'day' : 'dusk'}>
        <div className="wrap bar">
          <a className="brand" href={project ? '/' : '#main'} aria-label="Om Apar home">
            <img src="/mark.svg" alt="" width="39" height="35" />
            Om Apar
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
