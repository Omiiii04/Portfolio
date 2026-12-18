import { workers } from './scenarios'
type SceneState = { scene: number; flags: boolean[]; target: number }
export function Diagram({ scene, flags, target }: SceneState) {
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
