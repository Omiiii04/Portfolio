import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  ArrowLeft,
  Search,
  ContactRound,
  MapPin,
  Menu,
  Code2,
} from 'lucide-react'
import { PROFILE, ACHIEVEMENTS, EXPERIENCE, CERTIFICATIONS } from '../src/data/portfolio'
import { studies, pathFor, otherWork, availability, type Study } from './work'
import { DownloadCV, Tools, Socials, CopyEmail, nav, type Panel } from './Tools'
import { Lab, Explorer } from './Lab'
import { Visual } from './Visual'

function Story({ recruiter }: { recruiter: () => void }) {
  const [claim, check] = useState('111Conflicting')
  const [router, route] = useState('122Code')
  function sync(index: number, flags: boolean[], target: number, label: string) {
    if (index === 1) check(flags.map(Number).join('') + label)
    else
      route(
        flags.map((online, i) => (target === i ? 1 : online ? 2 : 0)).join('') +
          (['Code', 'Text', 'Multimodal'][target] ?? 'No worker'),
      )
  }
  const skills = [
    'PyTorch',
    'Machine learning',
    'FastAPI',
    'LLMs',
    'Python',
    'RAG',
    'MLOps',
    'Docker',
    'AI agents',
    'NLP',
  ]
  return (
    <div className="story">
      <Visual claim={claim} router={router} />
      <section className="hero wrap" aria-label="Introduction">
        <div className="intro">
          <div className="availability">
            <i />
            {availability}
          </div>
          <h1>Om Apar</h1>
          <div className="role">
            AI/ML Engineer
            <svg viewBox="0 0 382 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 15Q130 -3 376 10Q252 7 124 17" />
            </svg>
          </div>
          <p>
            I build AI systems that check claims, route requests to the right model and coordinate
            agents.
          </p>
          <div className="actions">
            <a href="#work" className="btn primary">
              Explore work <ArrowDown size={19} />
            </a>
            <button className="btn" onClick={recruiter}>
              <ContactRound size={19} />
              Recruiter view
            </button>
          </div>
          <div className="meta">
            <Socials />
            <span className="location">
              <MapPin size={16} /> Pune, India
            </span>
            <span>Class of 2027</span>
          </div>
        </div>
        <div className="mobile-slot" />
      </section>
      <div className="tape">
        <div className="tape-track">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} aria-hidden={i !== 0}>
              {skills.map((s) => (
                <span key={s}>
                  {s}
                  <b>✳</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <section id="work" className="wrap chapters" aria-label="Featured work">
        {studies.map((study) => (
          <Lab key={study.id} study={study} onScene={sync} />
        ))}
      </section>
    </div>
  )
}
function More() {
  return (
    <div className="wrap">
      <section className="block" id="more" aria-label="More projects">
        <h2>More projects</h2>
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
      </section>
      <section id="experience" className="block">
        <h2>Experience & education</h2>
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
      </section>
      <section className="block" id="wins">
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
      </section>
      <section id="about" className="block about">
        <h2>About me</h2>
        <div>
          <p>
            I’m Om, a computer science student in Pune, graduating in 2027. I like finding out what
            happens around a model. Which sources should it trust? What should happen if the machine
            running it goes offline?
          </p>
          <p>
            That curiosity led me to build retrieval pipelines, experiment with multi-agent systems and
            work on model deployment. I’m looking for an AI/ML team where I can keep learning how these
            systems behave in real use.
          </p>
          <h3>Certifications</h3>
          {CERTIFICATIONS.map((c) => (
            <p key={c.title}>
              {c.title} · {c.issuer}
            </p>
          ))}
        </div>
      </section>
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
  const [current, set] = useState('')
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open((old) => (old === 'search' ? null : 'search'))
      }
    }
    function track() {
      const active = nav.filter(
        (n) =>
          (document.getElementById(n.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <=
          innerHeight * 0.45,
      )
      set(
        scrollY + innerHeight >= document.body.scrollHeight - 4
          ? 'Contact'
          : (active.pop() ?? (project ? 'Work' : '')),
      )
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('scroll', track)
    }
  }, [project])
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <a className="brand" href={project ? '/' : '#main'} aria-label="Om Apar home">
            <img src="/mark.svg" alt="" width="41" height="41" />
            Om Apar
          </a>
          <nav>
            {nav.map((n) => (
              <a
                key={n}
                aria-current={current === n ? 'location' : undefined}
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
      <main id="main">
        {project ? (
          <CaseStudy project={project} />
        ) : (
          <>
            <Story recruiter={() => open('recruiter')} />
            <More />
          </>
        )}
      </main>
      <footer className={project ? 'plain' : ''} id="contact">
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
      {panel && <Tools key={panel} panel={panel} close={() => open(null)} open={open} />}
    </>
  )
}
