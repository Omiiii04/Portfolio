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
  await p.locator('.ride').waitFor()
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
  const at = (i) => p.locator('.ride[data-chapter="' + i + '"]').waitFor()
  await button('Story sound').click()
  assert.equal(await button('Story sound').getAttribute('aria-pressed'), 'true')
  await p.getByText('Start the story').click()
  await at(1)
  await p.getByText('Trust the photo').click()
  await at(2)
  const verdict = p.locator('.sources output')
  await verdict.getByText(/Conflicting/).waitFor()
  await p.getByText('Send status').click()
  await at(3)
  await p.getByText('See what happens').click()
  await at(4)
  await p.getByText('Still unsure.').waitFor()
  await p.getByText('Replay').click()
  await at(1)
  await p.getByText('Trust the photo').click()
  await at(2)
  await p.locator('.sources input').first().uncheck()
  await verdict.getByText(/Contradicted/).waitFor()
  await p.getByText('Send the warning').click()
  await at(3)
  await button('Cut the backup').click()
  await p.getByText(/No compatible worker/).waitFor()
  await p.getByText('See what happens').click()
  await at(4)
  await p.getByText('No reply.').waitFor()
  await p.getByText('Replay').click()
  await at(1)
  await p.getByText('Check it').click()
  await at(2)
  await p.getByText('Send the warning').click()
  await at(3)
  await p.getByText('See what happens').click()
  await at(4)
  await p.getByText('Message received.').waitFor()
  await button('Story sound').click()
  await p.getByText('Meet the engineer').click()
  await at(5)
  await button('More projects').click()
  assert.equal(await p.locator('dialog .project').count(), 4)
  await p.keyboard.press('Escape')
  await p.locator('.index button').first().click()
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
  await p.locator('.index button').nth(1).click()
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
  await p.locator('.index a').nth(1).click()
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
  await p.locator('.ride').waitFor()
  await shot('phone')
  await button('Menu').click()
  await p.locator('dialog').getByText('Experience').click()
  await p.waitForURL('**/#experience')
  await at(5)
  await button('My experience').click()
  assert.equal(await p.locator('.history').count(), 3)
  await p.keyboard.press('Escape')
  await shot('phone-history')
  await p.keyboard.press('Control+k')
  await p.getByRole('searchbox').fill('contact')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/#contact')
  await at(6)
  await shot('phone-contact')
  assert.ok(await p.locator('#contact').evaluate((el) => el.getBoundingClientRect().top < innerHeight))
  await p.goto(url)
  for (const width of [320, 390, 768, 900, 1280]) {
    await p.setViewportSize({ width, height: 844 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
  }
  const mouse = await browser.newPage({ viewport: { width: 1200, height: 720 } })
  await mouse.goto(url)
  await mouse.locator('.cover').waitFor()
  await mouse.mouse.wheel(0, 300)
  await mouse.waitForFunction(
    () => document.querySelector('.storm-page').style.clipPath.startsWith('polygon'),
    null,
    { timeout: 4000 },
  )
  await mouse.waitForTimeout(80)
  await mouse.screenshot({ path: '.cache/page-turn.png' })
  await mouse.waitForFunction(() => Math.abs(scrollY - 720) <= 1, null, { timeout: 3500 })
  await mouse.mouse.wheel(0, -110)
  await mouse.waitForFunction(() => scrollY <= 1, null, { timeout: 3500 })
  await mouse.locator('nav a[href="/#work"]').click()
  await mouse.locator('.ride[data-chapter="2"]').waitFor({ timeout: 3000 })
  await mouse.close()
  const phone = await browser.newPage({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(url)
  await phone.locator('.ride').waitFor({ timeout: 6000 })
  const session = await phone.context().newCDPSession(phone)
  const touch = (type, y) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }],
    })
  await touch('touchStart', 710)
  for (let step = 1; step <= 10; step++) {
    await touch('touchMove', 710 - 55 * step)
    await phone.waitForTimeout(34)
  }
  await phone.waitForTimeout(120)
  await phone.screenshot({ path: '.cache/motion.png' })
  assert.ok((await phone.evaluate(() => scrollY)) > 100)
  assert.match(await phone.locator('.storm-page').evaluate((el) => el.style.clipPath), /polygon/)
  await touch('touchEnd')
  await phone.waitForTimeout(900)
  assert.equal(await phone.locator('.ride').getAttribute('data-chapter'), '1')
  for (const [width, height] of [
    [393, 852],
    [320, 568],
    [844, 390],
    [768, 1024],
    [1280, 720],
  ]) {
    await phone.setViewportSize({ width, height })
    for (const i of [0, 1, 2, 3, 4, 5, 6, 3, 1, 0]) {
      const section = phone.locator('.page').nth(i)
      await section.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      await phone.locator('.ride[data-chapter="' + i + '"]').waitFor({ timeout: 2500 })
      await section.locator('img').evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())))
      const visible = await section.locator('.spread').evaluate((el) => {
        const rect = el.getBoundingClientRect()
        return (
          Math.abs(rect.top) < 2 &&
          !el.inert &&
          document.documentElement.scrollWidth === innerWidth &&
          Array.from(el.querySelectorAll('a,button,h2')).every((c) => {
            if (c.offsetWidth === 0) return true
            const bounds = c.getBoundingClientRect()
            return bounds.left >= 0 && bounds.right <= innerWidth + 2 && bounds.bottom <= rect.bottom + 2
          })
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
