import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

await mkdir('.cache', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4286 } })
const url = server.resolvedUrls.local[0]
const errors = []
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.setDefaultTimeout(5000)
  const button = (name) => p.getByRole('button', { name, exact: true })
  const shot = async (name) => p.screenshot({ path: '.cache/' + name + '.png' })
  await p.goto(url)
  await p.locator('.stage.ready').waitFor()
  await p.evaluate(() => document.fonts.ready)
  await shot('desktop')
  await button('Play animation').click()
  await p.locator('.stage.ready').waitFor()
  await p.waitForTimeout(450)
  await shot('motion')
  await button('Pause animation').click()
  await button('Recruiter view').click()
  await p.locator('dialog').waitFor()
  const [download] = await Promise.all([p.waitForEvent('download'), p.locator('dialog .resume').click()])
  assert.equal(download.suggestedFilename(), 'Om-Apar-Resume.pdf')
  await p.keyboard.press('Escape')
  await p.keyboard.press('Control+k')
  await p.getByRole('searchbox').fill('pythOn')
  assert.ok((await p.locator('.results a').count()) >= 2)
  await p.getByRole('searchbox').fill('nothingmatchesthis')
  await p.getByText(/No matches/).waitFor()
  await p.keyboard.press('Escape')
  await p.getByText('Explore work').click()
  const claim = p.locator('#osint'),
    router = p.locator('#inference')
  await claim.locator('.row').nth(2).click()
  await claim
    .locator('.outcome')
    .getByText(/Supported/)
    .waitFor()
  await claim.locator('.row').nth(1).click()
  await claim
    .locator('.outcome')
    .getByText(/Unverified/)
    .waitFor()
  await claim.locator('select').selectOption('1')
  await claim.locator('.row').first().click()
  await claim
    .locator('.outcome')
    .getByText(/Contradicted/)
    .waitFor()
  await claim.getByText('Reset').click()
  await router.locator('.row').first().click()
  await router.getByText(/Retry on/).waitFor()
  await shot('retry')
  await router.locator('.row').last().click()
  await router.getByText(/No compatible worker/).waitFor()
  await button('Text').click()
  await router.getByText(/Routed to Text/).waitFor()
  await button('Vision').click()
  await router.getByText(/No compatible worker/).waitFor()
  await router.getByText('Reset').click()
  await router.getByText('Read case study').click()
  await p.waitForURL('**/work/distributed-inference/')
  await p.reload()
  await p.locator('.steps button').nth(2).click()
  await p
    .locator('.explorer p')
    .getByText(/ChromaDB/)
    .waitFor()
  await p.locator('.study .project').click()
  await p.waitForURL('**/work/claim-verification/')
  await p.locator('.steps button').last().click()
  await p
    .locator('.explorer p')
    .getByText(/verdict/)
    .waitFor()
  for (const width of [320, 390, 768, 900, 1280]) {
    await p.setViewportSize({ width, height: 844 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto(url)
  await p.locator('.stage.ready').waitFor()
  await shot('phone')
  await button('Menu').click()
  await p.locator('dialog').getByText('Experience').click()
  await p.waitForURL('**/#experience')
  await p.waitForTimeout(250)
  await shot('phone-history')
  await p.keyboard.press('Control+k')
  await p.getByRole('searchbox').fill('contact')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/#contact')
  await shot('phone-contact')
  assert.ok(await p.locator('#contact').evaluate((el) => el.getBoundingClientRect().top < innerHeight))
  await p.goto(url)
  for (const width of [320, 390, 768, 900, 1280]) {
    await p.setViewportSize({ width, height: 844 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
  }
  const fallback = await browser.newPage({ viewport: { width: 1280, height: 780 } })
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await fallback.goto(url)
  await fallback.locator('.poster').waitFor()
  assert.ok(await fallback.locator('.poster').evaluate((el) => el.naturalWidth > 400))
  await fallback.locator('.stage.fallback').waitFor({ timeout: 5000 })
  await fallback.locator('canvas').press('ArrowRight')
  assert.notEqual(
    await fallback.locator('.turntable').evaluate((e) => getComputedStyle(e).backgroundPosition),
    '0% 0%',
  )
  await fallback
    .locator('#inference')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await fallback.locator('[data-scene="2"]').waitFor()
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(url)
  await phone.locator('.stage.ready').waitFor({ timeout: 6000 })
  assert.equal(await phone.getByRole('button', { name: 'Pause animation' }).count(), 1)
  const session = await phone.context().newCDPSession(phone)
  const touch = (type, x, y) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
    })
  const shotCanvas = () => phone.locator('canvas').screenshot()
  const start = await shotCanvas()
  const bounds = await phone.locator('canvas').boundingBox()
  const y = bounds.y + bounds.height / 2
  await touch('touchStart', 100, y)
  await touch('touchMove', 190, y)
  await touch('touchMove', 270, y)
  await phone.waitForTimeout(300)
  await phone.screenshot({ path: '.cache/touch-drag.png' })
  assert.ok(!start.equals(await shotCanvas()), 'The model should turn after a horizontal drag')
  assert.equal(await phone.evaluate(() => scrollY), 0)
  await touch('touchEnd')
  await touch('touchStart', 195, y)
  for (let step = 1; step < 8; step++) {
    await touch('touchMove', 195, y - 45 * step)
    await phone.waitForTimeout(35)
  }
  await touch('touchEnd')
  await phone.waitForTimeout(400)
  assert.ok((await phone.evaluate(() => scrollY)) > 100)
  for (const i of [1, 2, 3, 4, 5, 6, 7, 4, 2, 1, 0]) {
    const sel = ['.hero', '#osint', '#inference', '#more', '#experience', '#wins', '#about', '#contact'][
      i
    ]
    await phone
      .locator(sel)
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await phone.locator('.stage.ready[data-scene="' + i + '"]').waitFor({ timeout: 2500 })
  }
  await phone.screenshot({ path: '.cache/mobile-return.png' })
  assert.deepEqual(errors, [])
  console.log('Portfolio browser checks passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
