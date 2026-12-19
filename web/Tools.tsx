import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Download, Mail, Search, X, Check, Copy } from 'lucide-react'
import { PROFILE, EXPERIENCE, SKILL_GROUPS, CERTIFICATIONS, ACHIEVEMENTS } from '../src/data/portfolio'
import { studies, pathFor, otherWork, resume, availability } from './work'

import { sections, courses } from './chapters'
export type Panel = 'search' | 'recruiter' | 'menu'
export function DownloadCV() {
  return (
    <a className="btn resume" href={resume} download>
      Résumé <Download size={17} />
    </a>
  )
}
export function Socials({ profilesOnly = false }: { profilesOnly?: boolean }) {
  return (
    <div className="socials">
      <a href={PROFILE.github} aria-label="GitHub">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 .7A11.5 11.5 0 0 0 8.36 23.1c.58.1.78-.25.78-.55v-2.16c-3.2.7-3.87-1.35-3.87-1.35-.52-1.33-1.27-1.68-1.27-1.68-1.05-.72.08-.7.08-.7 1.15.09 1.75 1.18 1.75 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.3-5.23-1.28-5.23-5.69 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.12-3.04 0 0 .97-.31 3.17 1.18a11.05 11.05 0 0 1 5.77 0c2.19-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.42-2.69 5.39-5.25 5.68.42.36.78 1.06.78 2.14v3.16c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z" />
        </svg>
      </a>
      <a href={PROFILE.linkedin} aria-label="LinkedIn">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M3 1.5h18A1.5 1.5 0 0 1 22.5 3v18a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 21V3A1.5 1.5 0 0 1 3 1.5Zm2 7.8v10h3.1v-10Zm1.55-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10.3 9.3v10h3.1v-5c0-1.5.43-2.55 1.96-2.55 1.5 0 1.7 1.23 1.7 2.65v4.9h3.1v-5.56c0-2.9-.62-4.7-3.7-4.7-1.46 0-2.49.75-3.14 1.68V9.3Z"
          />
        </svg>
      </a>
      {!profilesOnly && <a href={'mailto:' + PROFILE.email} aria-label="Email Om">
        <Mail />
      </a>}
    </div>
  )
}
export function CopyEmail() {
  const [state, set] = useState('Copy email')
  return (
    <button
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(PROFILE.email)
          set('Copied')
        } catch {
          set('Select the email address to copy')
        }
        setTimeout(() => set('Copy email'), 2300)
      }}
      aria-label={state}
      title={state}
    >
      {state === 'Copied' ? <Check /> : <Copy />}
      <span aria-live="polite">{state !== 'Copy email' ? state : ''}</span>
    </button>
  )
}
const items = [
  ...sections.map(({ id, name }) => ({
    name,
    href: '/#' + id,
    keys:
      (
        {
          work: 'work demos code',
          skills: SKILL_GROUPS.flatMap((g) => g.items).join(' ') + ' LM Studio Ollama Conda VS Code WSL',
          experience: 'internships google aicte',
          education: 'college degree SGPA',
          coursework: courses.join(' '),
          achievements: 'hackathons ' + ACHIEVEMENTS.map((a) => a.title).join(' '),
          certifications: CERTIFICATIONS.map((c) => c.title + ' ' + c.issuer).join(' '),
        } as Record<string, string>
      )[id] || '',
    kind: 'Section',
  })),
  ...studies.map((p) => ({
    name: p.title,
    href: pathFor(p),
    keys: [p.id, ...p.tags, p.summary].join(' '),
    kind: 'Case study',
  })),
  ...otherWork.map((p) => ({ name: p.name, href: p.url, keys: p.stack, kind: 'GitHub' })),
  { name: 'Résumé', href: resume, keys: 'resume cv download', kind: 'PDF' },
  { name: 'Email Om', href: 'mailto:' + PROFILE.email, keys: 'contact hire', kind: PROFILE.email },
  { name: 'GitHub', href: PROFILE.github, keys: 'source', kind: 'Profile' },
  { name: 'LinkedIn', href: PROFILE.linkedin, keys: 'network', kind: 'Profile' },
]
export function Tools({
  panel,
  close,
  open,
}: {
  panel: Panel
  close: () => void
  open: (p: Panel) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [query, set] = useState('')
  const [index, highlight] = useState(0)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])
  const results = items.filter((v) =>
    (v.name + ' ' + v.keys).toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-labelledby="dialog-title"
    >
      <div className="modal-body">
        <button aria-label="Close" className="close icon" onClick={close}>
          <X />
        </button>
        <h2 id="dialog-title">
          {panel === 'search' ? 'Search portfolio' : panel === 'menu' ? 'Menu' : 'Recruiter view'}
        </h2>
        {panel === 'menu' ? (
          <div className="mobile-links">
            <button onClick={() => open('search')}>Search portfolio</button>
            {sections.map(({ id, name: n }) => (
              <a key={n} href={'/#' + id} onClick={close}>
                {n}
              </a>
            ))}
            <button onClick={() => open('recruiter')}>Recruiter view</button>
          </div>
        ) : panel === 'recruiter' ? (
          <>
            <h3>Om Apar · AI/ML Engineer</h3>
            <p>{availability}. Based in Pune, India.</p>
            <p>B.E. Computer Science, Savitribai Phule Pune University. Class of 2027. SGPA 9.71/10.</p>
            {EXPERIENCE.slice(0, 2).map((x) => (
              <p key={x.role}>
                <strong>{x.role}</strong>
                <br />
                {x.detail}
              </p>
            ))}
            <p>
              IIT Bombay Hackathon top 5, Smart India Hackathon 2024 finalist and VIT Code Apex rank 7.
            </p>
            <div className="jump-list">
              {sections.slice(1).map((s) => (
                <a href={'/#' + s.id} onClick={close} key={s.id}>
                  {s.name}
                </a>
              ))}
            </div>
            <div className="actions">
              <DownloadCV />
              <a className="btn primary" href={'mailto:' + PROFILE.email}>
                <Mail size={17} />
                Email Om
              </a>
            </div>
          </>
        ) : (
          <>
            <label className="search-input">
              <Search />
              <input
                autoFocus
                type="search"
                placeholder="Find work, skills, links…"
                aria-label="Search portfolio"
                value={query}
                onChange={(e) => {
                  set(e.target.value)
                  highlight(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault()
                    close()
                    return
                  }
                  if (!results.length) return
                  if (e.key === 'Enter') ref.current?.querySelectorAll('a')[index]?.click()
                  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
                    e.preventDefault()
                    const next =
                      (index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
                    highlight(next)
                    ref.current?.querySelectorAll('a')[next]?.scrollIntoView({ block: 'nearest' })
                  }
                }}
              />
            </label>
            <div className="results">
              {results.map((item, i) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  data-active={index === i}
                  onPointerMove={() => highlight(i)}
                >
                  {item.name}
                  <small>{item.kind}</small>
                  <ArrowUpRight size={16} />
                </a>
              ))}
              {!results.length && <p>No matches. Try “Python” or “experience”.</p>}
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
