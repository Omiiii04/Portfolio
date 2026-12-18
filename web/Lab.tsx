import { useState } from 'react'
import { ArrowUpRight, RotateCcw, ChevronDown, Check, GitBranch, CircleDashed } from 'lucide-react'
import { Diagram } from './Visual'
import { claims, verdict, tasks, workers, route } from './scenarios'
import { pathFor, type Study } from './work'

export function Lab({
  study,
  standalone = false,
  onScene,
}: {
  study: Study
  standalone?: boolean
  onScene?: (index: number, flags: boolean[], target: number, label: string) => void
}) {
  const isClaim = study.id === 'osint'
  const [selected, select] = useState(0)
  const [flags, set] = useState([true, true, true])
  const [status, why] = verdict(isClaim ? selected : 0, flags)
  const routing = route(selected, flags)
  function update(n: number, values: boolean[]) {
    select(n)
    set(values)
    onScene?.(
      isClaim ? 1 : 2,
      values,
      isClaim ? -1 : (route(n, values).target ?? -1),
      isClaim ? verdict(n, values)[0] : '',
    )
  }
  const all = [true, true, true]
  return (
    <article id={study.id} className={'chapter ' + (standalone ? 'standalone' : '')}>
      <div className="chapter-copy">
        <div className="kicker">
          {isClaim ? '01' : '02'} / {study.title}
        </div>
        <h2>{standalone ? 'Try the simulation' : study.question}</h2>
        <p>
          {isClaim
            ? 'I built a pipeline that weighs evidence before an AI writes the explanation. Switch sources off to see why that matters.'
            : 'I built a router that finds a compatible model for each request. Take a worker offline and watch it try another.'}
        </p>
        {!standalone && (
          <a className="text-link" href={pathFor(study)}>
            Read case study <ArrowUpRight size={18} />
          </a>
        )}
      </div>
      <div className="lab">
        <div className="lab-head">
          <span>
            <CircleDashed size={16} /> Interactive simulation
          </span>
          <button onClick={() => update(0, all)}>
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        {isClaim ? (
          <label className="select">
            <span className="sr">Sample claim</span>
            <span className="claim-text" aria-hidden="true">
              {claims[selected].text}
            </span>
            <select value={selected} onChange={(e) => update(+e.target.value, all)}>
              {claims.map(({ text }, i) => (
                <option key={text} value={i}>
                  {text}
                </option>
              ))}
            </select>
            <ChevronDown size={18} />
          </label>
        ) : (
          <div className="tabs" role="group" aria-label="Request type">
            {tasks.map((t, i) => (
              <button key={t} aria-pressed={i === selected} onClick={() => update(i, flags)}>
                {t}
              </button>
            ))}
          </div>
        )}
        {flags.map((active, i) => {
          const source = isClaim ? claims[selected].evidence[i] : null
          const worker = workers[i]
          return (
            <button
              className={'row ' + (active ? '' : 'off')}
              key={i}
              aria-pressed={active}
              onClick={() =>
                update(
                  selected,
                  flags.map((v, k) => (k === i ? !v : v)),
                )
              }
            >
              {source ? (
                <span className="check">{active && <Check size={15} />}</span>
              ) : (
                <span className="switch" />
              )}
              <span className="row-title">
                {source ? source[0] : worker.name}
                <small>{source ? source[1] : worker.accepts.join(', ')}</small>
              </span>
              <span className={source && !source[2] ? 'warning' : ''}>
                {source ? (source[2] ? 'Supports' : 'Contradicts') : active ? 'Online' : 'Offline'}
              </span>
            </button>
          )
        })}
        <div className="inline-graph" aria-hidden="true">
          <Diagram
            scene={isClaim ? 1 : 2}
            flags={flags}
            target={isClaim ? -1 : (routing.target ?? -1)}
          />
        </div>
        <div className="outcome" aria-live="polite">
          <GitBranch size={21} />
          <div>
            {isClaim ? status : routing.title}
            <small>{isClaim ? why : routing.detail}</small>
          </div>
        </div>
        <small>
          {isClaim
            ? 'Fictional examples use a two-source rule. The full engine also weighs credibility, independence and timing.'
            : 'This browser demo uses a fixed worker order. The full scheduler ranks available workers dynamically.'}
        </small>
      </div>
    </article>
  )
}
export function Explorer({ study }: { study: Study }) {
  const [current, set] = useState(0)
  return (
    <section className="explorer">
      <h2>Inside the pipeline</h2>
      <div className="steps">
        {study.stages.map((stage, i) => (
          <button key={i} onClick={() => set(i)} aria-pressed={current === i}>
            <span>0{i + 1}</span>
            {stage.name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{study.stages[current].detail}</p>
    </section>
  )
}
