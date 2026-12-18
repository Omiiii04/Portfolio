import { useEffect, useRef, useState } from 'react'
import { chapters } from './chapters'
import { Volume2, VolumeX, LoaderCircle, Music2, ArrowUpRight, X, Minus, Plus } from 'lucide-react'

// Both arrangements share a 16-bar timeline. Start them on the same audio
// clock so that even a rapid chapter change keeps the melody in time.
function soundtrack(chapter: number, ready: () => void, failed: () => void) {
  const ctx = new AudioContext()
  const controller = new AbortController()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const stems = [ctx.createGain(), ctx.createGain()]
  stems.forEach((stem) => stem.connect(master))
  // A short filtered noise burst models boot strikes, the winch and air rush.
  const air = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = air.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  function foley(e: Event) {
    const cue = (e as CustomEvent<string>).detail
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      vol = ctx.createGain()
    const [start, end, duration, amp] =
      cue === 'wire'
        ? [4600, 660, 0.35, 0.13]
        : cue === 'wind'
          ? [220, 950, 0.85, 0.08]
          : cue === 'land'
            ? [560, 90, 0.37, 0.48]
            : [340, 115, 0.13, 0.28]
    const now = ctx.currentTime
    source.buffer = air
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(start, now)
    filter.frequency.exponentialRampToValueAtTime(end, now + duration)
    vol.gain.setValueAtTime(0, now)
    vol.gain.linearRampToValueAtTime(amp, now + (cue === 'wind' ? 0.35 : 0.008))
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    source.connect(filter).connect(vol).connect(master)
    source.start(now)
    source.stop(now + duration)
  }
  window.addEventListener('scout-cue', foley, { signal: controller.signal })
  function scene(index: number, initial = false) {
    const mix = chapters[index].mix
    stems.forEach((stem, i) => {
      if (initial) stem.gain.value = mix[i]
      else stem.gain.setTargetAtTime(mix[i], ctx.currentTime, 0.42)
    })
  }
  scene(chapter, true)
  const { signal } = controller
  function visibility() {
    if (document.hidden) void ctx.suspend()
    else void ctx.resume()
  }
  document.addEventListener('visibilitychange', visibility)
  async function start() {
    const playing = ctx.resume()
    const tracks = Promise.all(
      ['signal', 'reprise'].map(async (name) => {
        const response = await fetch('/' + name + '.mp3', { signal })
        if (!response.ok) throw Error('Soundtrack unavailable')
        return ctx.decodeAudioData(await response.arrayBuffer())
      }),
    )
    const [, buffers] = await Promise.all([playing, tracks])
    if (signal.aborted) return
    const time = ctx.currentTime + 0.05
    buffers.forEach((buffer, i) => {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopEnd = (16 * 4 * 60) / 112
      source.connect(stems[i])
      source.start(time)
    })
    master.gain.setTargetAtTime(1, time, 0.18)
    ready()
  }
  void start().catch(() => {
    if (!signal.aborted) failed()
  })
  return {
    scene,
    stop() {
      controller.abort()
      document.removeEventListener('visibilitychange', visibility)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.025)
      window.setTimeout(() => void ctx.close(), 180)
    },
  }
}
const album = '0gMoOLPKG4aXONDKFnSogc'

function AlbumPlayer({ close }: { close: () => void }) {
  const [compact, resize] = useState(false)
  useEffect(() => {
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) close()
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [close])
  return (
    <section className="ost-player" id="ost-player" aria-label="Anime soundtrack">
      <div>
        <strong>Attack on Titan · S2</strong>
        <button
          aria-label={compact ? 'Expand album' : 'Compact player'}
          onClick={() => resize(!compact)}
        >
          {compact ? <Plus size={16} /> : <Minus size={16} />}
        </button>
        <button aria-label="Close soundtrack" onClick={close}>
          <X size={17} />
        </button>
      </div>
      <iframe
        title="Attack on Titan Season 2 soundtrack by Hiroyuki Sawano"
        src={'https://open.spotify.com/embed/album/' + album + '?theme=0'}
        width="100%"
        height={compact ? 152 : 352}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
      />
      <a href={'https://open.spotify.com/album/' + album} target="_blank" rel="noopener noreferrer">
        Open in Spotify <ArrowUpRight size={15} />
      </a>
    </section>
  )
}

export function Sound({ chapter }: { chapter: number }) {
  const [albumOpen, setAlbumOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const player = useRef<ReturnType<typeof soundtrack> | null>(null)
  const [state, set] = useState<'off' | 'loading' | 'on' | 'error' | 'unsupported'>('off')
  useEffect(() => {
    if (!window.AudioContext) set('unsupported')
    return () => player.current?.stop()
  }, [])
  useEffect(() => {
    player.current?.scene(chapter)
  }, [chapter])
  const on = state === 'on' || state === 'loading'
  function closeAlbum() {
    setAlbumOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function toggle() {
    setAlbumOpen(false)
    if (player.current) {
      player.current.stop()
      player.current = null
      set('off')
      return
    }
    const failed = () => {
      player.current?.stop()
      player.current = null
      set('error')
    }
    set('loading')
    try {
      player.current = soundtrack(chapter, () => set('on'), failed)
    } catch {
      failed()
    }
  }
  return (
    <>
      <button
        className="ost-toggle"
        ref={trigger}
        aria-expanded={albumOpen}
        aria-controls={albumOpen ? 'ost-player' : undefined}
        aria-label="Anime OST"
        title="Attack on Titan soundtrack on Spotify"
        onClick={() => {
          if (on) toggle()
          setAlbumOpen(!albumOpen)
        }}
      >
        <Music2 size={16} />
        OST
      </button>
      {albumOpen && <AlbumPlayer close={closeAlbum} />}
      {state !== 'unsupported' && (
        <button
          className="sound"
          aria-label="Story sound"
          aria-pressed={on}
          aria-busy={state === 'loading'}
          title={on ? 'Mute original score' : 'Play original score'}
          onClick={toggle}
        >
          {state === 'loading' ? (
            <LoaderCircle size={19} />
          ) : on ? (
            <Volume2 size={19} />
          ) : (
            <VolumeX size={19} />
          )}
          {state === 'error' && <span role="alert">Audio unavailable. Tap to retry.</span>}
        </button>
      )}
    </>
  )
}
