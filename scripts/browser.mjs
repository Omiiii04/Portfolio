import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

await mkdir('.cache', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4286 } })
const url = server.resolvedUrls.local[0]
const errors = []
const browser = await chromium.launch({ channel: 'chrome' })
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
  await p.locator('.journey.playing').waitFor()
  await p.evaluate(() => document.fonts.ready)
  await shot('desktop')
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
  const at = (i) => p.locator('.playing[data-chapter="' + i + '"]').waitFor()
  await p.getByText('Start my story').click()
  await at(1)
  await button('More projects').click()
  assert.equal(await p.locator('dialog .project').count(), 4)
  await p.keyboard.press('Escape')
  await p.locator('nav a[href="/#work"]').click()
  await at(2)
  await button('Try a claim').click()
  const claim = p.locator('dialog .chapter'),
    router = claim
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
  await p.keyboard.press('Escape')
  await p.locator('.next').click()
  await at(3)
  await button('Take one offline').click()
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
  await p.keyboard.press('Escape')
  await p.locator('#inference .soft').click()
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
  await p.locator('.journey.playing').waitFor()
  await shot('phone')
  await button('Menu').click()
  await p.locator('dialog').getByText('Experience').click()
  await p.waitForURL('**/#experience')
  await at(4)
  await button('My experience').click()
  assert.equal(await p.locator('.history').count(), 3)
  await p.keyboard.press('Escape')
  await shot('phone-history')
  await p.keyboard.press('Control+k')
  await p.getByRole('searchbox').fill('contact')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/#contact')
  await at(5)
  await shot('phone-contact')
  assert.ok(await p.locator('#contact').evaluate((el) => el.getBoundingClientRect().top < innerHeight))
  await p.goto(url)
  for (const width of [320, 390, 768, 900, 1280]) {
    await p.setViewportSize({ width, height: 844 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
  }
  const mouse = await browser.newPage({ viewport: { width: 1200, height: 720 } })
  await mouse.goto(url)
  await mouse.locator('.playing').waitFor()
  for (const direction of [1, -1]) {
    await mouse.mouse.wheel(0, 100 * direction)
    await mouse.waitForFunction((top) => Math.abs(scrollY - top) <= 1, direction === 1 ? 720 : 0, {
      timeout: 4000,
    })
  }
  await mouse.setViewportSize({ width: 520, height: 240 })
  await mouse.locator('.reading').waitFor({ timeout: 3500 })
  await mouse.locator('#contact').scrollIntoViewIfNeeded()
  assert.ok(await mouse.locator('#contact .lines').isVisible())
  await mouse.close()
  const fallback = await browser.newPage({ viewport: { width: 1280, height: 780 } })
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await fallback.goto(url)
  await fallback.locator('.playing').waitFor()
  await fallback.locator('.progress a').nth(3).click()
  await fallback.locator('.playing[data-chapter="3"]').waitFor({ timeout: 5000 })
  assert.ok(await fallback.locator('#inference .lines').isVisible())
  const phone = await browser.newPage({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(url)
  await phone.locator('.journey.playing').waitFor({ timeout: 6000 })
  const session = await phone.context().newCDPSession(phone)
  const touch = (type, y) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }],
    })
  const shotCanvas = () => phone.locator('canvas').screenshot()
  const start = await shotCanvas()
  await touch('touchStart', 710)
  for (let step = 1; step <= 10; step++) {
    await touch('touchMove', 710 - 55 * step)
    await phone.waitForTimeout(34)
  }
  await phone.waitForTimeout(120)
  await phone.screenshot({ path: '.cache/motion.png' })
  assert.ok((await phone.evaluate(() => scrollY)) > 100)
  assert.ok(!start.equals(await shotCanvas()), 'The plane should move with a swipe')
  await touch('touchEnd')
  await phone.waitForTimeout(900)
  assert.equal(await phone.locator('.journey').getAttribute('data-chapter'), '1')
  for (const [width, height] of [
    [393, 852],
    [320, 568],
    [844, 390],
    [768, 1024],
    [1280, 720],
  ]) {
    await phone.setViewportSize({ width, height })
    for (const i of [0, 1, 2, 3, 4, 5, 3, 1, 0]) {
      const section = phone.locator('.frame').nth(i)
      await section.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      await phone.locator('.playing[data-chapter="' + i + '"]').waitFor({ timeout: 2500 })
      assert.ok(
        await section.locator('img').evaluate(async (img) => {
          await img.decode()
          return img.naturalWidth > 400
        }),
      )
      const visible = await section.locator('.lines').evaluate((el) => {
        const rect = el.getBoundingClientRect()
        return (
          getComputedStyle(el).visibility === 'visible' &&
          rect.top >= document.querySelector('header').getBoundingClientRect().bottom - 1 &&
          rect.bottom <= document.querySelector('.hud').getBoundingClientRect().top + 1 &&
          document.documentElement.scrollWidth === innerWidth
        )
      })
      assert.ok(visible, 'Overlapping chapter ' + i + ' at ' + width + 'x' + height)
    }
  }
  await phone.screenshot({ path: '.cache/mobile-return.png' })
  assert.deepEqual(errors, [])
  console.log('Portfolio browser checks passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
