// The shell owns the timeout so even a failed application bundle reveals the static HTML.
export function opening(root: HTMLElement, index: number, scout: HTMLImageElement, signal: AbortSignal) {
  const overlay = document.getElementById('opening')
  if (!overlay) return
  const vista = root.querySelectorAll<HTMLImageElement>('.vista')[index]
  vista.fetchPriority = 'high'
  const ledge = new Image()
  ledge.src = '/ledge.webp'
  const assets = [
    vista.decode(), scout.decode(), ledge.decode(),
    document.fonts.load('650 16px "Figtree Variable"'),
    document.fonts.load('700 16px "Cinzel Variable"'),
    document.fonts.load('750 16px "Archivo Variable"'),
  ]
  if (!index) assets.push(root.querySelector<HTMLImageElement>('.identity img')!.decode())
  let count = 0
  const advance = () => {
    if (signal.aborted || !overlay.isConnected) return
    overlay.style.setProperty('--loaded', String(++count / assets.length))
    if (count === assets.length) {
      overlay.classList.add('ready')
      window.setTimeout(() => overlay.remove(), 300)
    }
  }
  assets.forEach((asset) => asset.then(advance, advance))
}
