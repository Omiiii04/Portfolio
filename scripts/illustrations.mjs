// Capture the same 3D scene for low-power browsers without WebGL 2.
import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 4287 } })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, opts) {
      return get.call(this, name, { ...opts, preserveDrawingBuffer: true })
    }
  })
  await p.goto(server.resolvedUrls.local[0])
  await p.locator('.stage.ready').waitFor({ timeout: 7000 })
  await p.evaluate(() => document.fonts.ready)
  for (const [i, sel] of [
    '.hero',
    '#osint',
    '#inference',
    '#more',
    '#experience',
    '#wins',
    '#about',
    '#contact',
  ].entries()) {
    await p.evaluate(
      (s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }),
      sel,
    )
    await p.waitForTimeout(130)
    assert.equal(await p.locator('.stage').getAttribute('data-scene'), String(i))
    const { poster, atlas } = await p.evaluate(async () => {
      const canvas = document.querySelector('canvas')
      const tiles = document.createElement('canvas')
      const size = 384
      tiles.width = size * 4
      tiles.height = size * 3
      const paint = tiles.getContext('2d')
      const poster = canvas.toDataURL('image/webp', 0.95)
      for (let j = 0; j < 12; j++) {
        paint.drawImage(canvas, (j % 4) * size, Math.floor(j / 4) * size, size, size)
        canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))),
        )
      }
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))
      return { poster, atlas: tiles.toDataURL('image/webp', 0.86) }
    })
    for (const [key, src] of [
      ['desktop', poster],
      ['spin', atlas],
    ]) {
      assert.ok(src.length > 6000)
      writeFileSync('public/' + key + '-' + i + '.webp', Buffer.from(src.split(',')[1], 'base64'))
    }
    console.log('Rendered', sel)
  }
  await p.setViewportSize({ width: 1200, height: 630 })
  await p.evaluate(() => scrollTo(0, 0))
  await p.addStyleTag({
    content:
      'header,.meta,.actions,.motion,.spin-note,.tape{display:none}.hero{padding:0;min-height:630px}.intro{width:55%}.hero h1{font-size:116px}.intro p{font-size:23px}.stage{width:595px;left:74%}',
  })
  await p.waitForTimeout(270)
  await p.screenshot({ path: 'public/social.png' })
} finally {
  await browser.close()
  server.httpServer.close()
}
