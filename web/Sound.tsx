import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

// Synthesize the ambience locally. No audio is fetched or started on page load.
function soundtrack() {
  const ctx = new AudioContext()
  const volume = ctx.createGain()
  volume.gain.value = 0
  volume.connect(ctx.destination)
  const rain = ctx.createBufferSource()
  const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  rain.buffer = noise
  rain.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1900
  const wet = ctx.createGain()
  wet.gain.value = 0
  rain.connect(filter).connect(wet).connect(volume)
  rain.start()
  const engine = ctx.createGain()
  engine.gain.value = 0
  engine.connect(volume)
  const voices = [1, 1.018, 2.01, 3.02].map((ratio) => {
    const wave = ctx.createOscillator()
    wave.type = 'triangle'
    wave.frequency.value = ratio * 43
    wave.connect(engine)
    wave.start()
    return { wave, ratio }
  })
  function scene(index: number) {
    const now = ctx.currentTime
    wet.gain.setTargetAtTime([0.05, 0.26, 0.21, 0.08, 0.035, 0, 0][index], now, 0.3)
    engine.gain.setTargetAtTime([0.032, 0.018, 0.01, 0, 0.028, 0, 0][index], now, 0.35)
    voices.forEach(({ wave, ratio }) =>
      wave.frequency.setTargetAtTime((index === 4 ? 66 : 43) * ratio, now, 0.48),
    )
    if (index === 4) {
      for (const [i, freq] of [392, 494, 587, 784].entries()) {
        const note = ctx.createOscillator(),
          amp = ctx.createGain(),
          start = now + i * 0.38
        note.frequency.value = freq
        amp.gain.setValueAtTime(0, start)
        amp.gain.linearRampToValueAtTime(0.045, start + 0.08)
        amp.gain.exponentialRampToValueAtTime(0.0001, start + 3)
        note.connect(amp).connect(volume)
        note.start(start)
        note.stop(start + 3)
      }
    }
  }
  function visibility() {
    if (document.hidden) void ctx.suspend()
    else void ctx.resume()
  }
  document.addEventListener('visibilitychange', visibility)
  volume.gain.setTargetAtTime(0.75, ctx.currentTime, 0.18)
  void ctx.resume()
  return {
    scene,
    stop() {
      document.removeEventListener('visibilitychange', visibility)
      volume.gain.setTargetAtTime(0, ctx.currentTime, 0.025)
      window.setTimeout(() => void ctx.close(), 180)
    },
  }
}

export function Sound({ chapter }: { chapter: number }) {
  const player = useRef<ReturnType<typeof soundtrack> | null>(null)
  const [on, set] = useState(false)
  const [available, support] = useState(true)
  useEffect(() => {
    support(!!window.AudioContext)
    return () => player.current?.stop()
  }, [])
  useEffect(() => {
    player.current?.scene(chapter)
  }, [chapter])
  if (!available) return null
  function toggle() {
    if (player.current) {
      player.current.stop()
      player.current = null
    } else {
      player.current = soundtrack()
      player.current.scene(chapter)
    }
    set(!!player.current)
  }
  return (
    <button
      className="sound"
      aria-label="Story sound"
      aria-pressed={on}
      title={on ? 'Mute story' : 'Play story sound'}
      onClick={toggle}
    >
      {on ? <Volume2 size={19} /> : <VolumeX size={19} />}
    </button>
  )
}
