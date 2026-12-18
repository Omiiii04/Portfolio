import { Pause, Play } from 'lucide-react'
import { workers } from './scenarios'
import { useFilm } from './Field'

export type SceneState = { scene: number; paused: boolean; flags: boolean[]; target: number }
export function Visual({ claim, router }: { claim: string; router: string }) {
  const { canvas, stage, status, frame, paused, pause, live, tap } = useFilm(claim, router)
  return (
    <div className={'stage ' + status} ref={stage}>
      <div className="toy">
        <div className="shadow" />
        <img
          className="poster"
          alt=""
          fetchPriority="high"
          src={'/desktop-' + (status === 'fallback' ? frame : 0) + '.webp'}
        />
        {status === 'fallback' && (
          <div
            className="turntable"
            style={{
              backgroundImage: 'url(/spin-' + frame + '.webp)',
              backgroundPosition: 'var(--sprite,0% 0%)',
            }}
          />
        )}
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label="3D desktop computer. Drag sideways or use the arrow keys to rotate. Press Enter to spin or Home to reset."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              tap()
              return
            }
            if (e.key === 'Home') live.current.spin = 0
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault()
              live.current.spin += e.key === 'ArrowLeft' ? -Math.PI / 6 : Math.PI / 6
            }
            stage.current?.classList.toggle('turning', live.current.spin !== 0)
            const step = ((Math.round((live.current.spin * 6) / Math.PI) % 12) + 12) % 12
            stage.current?.style.setProperty(
              '--sprite',
              ((step % 4) / 3) * 100 + '% ' + Math.floor(step / 4) * 50 + '%',
            )
          }}
        />
        <div className="spin-note" aria-hidden="true">
          spin me!
          <svg viewBox="0 0 100 70">
            <path d="M87 4Q92 54 14 56M32 39 11 56 36 64" />
          </svg>
        </div>
        <svg className="doodle" viewBox="0 0 90 90" aria-hidden="true">
          <path d="M11 39Q35 38 40 9Q43 37 65 40Q43 42 38 70Q36 42 11 39ZM56 67Q69 65 71 51Q72 66 85 67Q72 70 70 82Q69 70 56 67Z" />
        </svg>
      </div>
      {status !== 'fallback' && (
        <button
          className="motion"
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </div>
  )
}
export function Diagram({ scene, flags, target }: Omit<SceneState, 'paused'>) {
  return (
    <div className={scene === 1 ? 'graph inward' : 'graph'}>
      <svg preserveAspectRatio="none" viewBox="0 0 100 100">
        {flags.map((active, i) => (
          <path
            key={i}
            className={active && (scene === 1 || target === i) ? 'flow' : ''}
            d={'M48 50 Q56 ' + (30 + i * 20) + ' 78 ' + (23 + i * 27)}
            stroke={active ? (target === i ? '#b92d0c' : '#214530') : '#adab98'}
          />
        ))}
        <path className="flow" d="M19 50H48" stroke="#214530" />
      </svg>
      <span style={{ left: '19%', top: '50%' }}>{scene === 1 ? 'Verdict' : 'Request'}</span>
      <span style={{ left: '48%', top: '50%' }}>{scene === 1 ? 'Stance' : 'Router'}</span>
      {flags.map((active, i) => (
        <span
          key={i}
          className={active ? (target === i ? 'chosen' : '') : 'offline'}
          style={{ left: '78%', top: 23 + i * 27 + '%' }}
        >
          {scene === 1 ? 'Source ' + (i + 1) : workers[i].name}
        </span>
      ))}
    </div>
  )
}
