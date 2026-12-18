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
  await p.locator('.command a[href="#about"]').click()
  await p.getByText('About Om', { exact: true }).waitFor()
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('nav a').count(), 5)
  for (const id of [
    'work',
    'skills',
    'certifications',
    'experience',
    'education',
    'coursework',
    'achievements',
    'contact',
  ]) {
    assert.equal(await p.locator('#' + id).count(), 1)
  }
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
  assert.equal(
    await p.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => r.name.endsWith('.mp3')),
    ),
    false,
  )
  await button('Story sound').click()
  await p.locator('.sound[aria-busy="false"]').waitFor()
  assert.equal(await button('Story sound').getAttribute('aria-pressed'), 'true')
  // Test the player controls without depending on Spotify's network availability.
  await p.route('https://open.spotify.com/embed/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<main>Album</main>' }),
  )
  assert.equal(await p.locator('.ost-player').count(), 0)
  await button('Anime OST').click()
  const embed = p.locator('.ost-player iframe')
  assert.equal(await button('Story sound').getAttribute('aria-pressed'), 'false')
  assert.equal(
    await embed.getAttribute('src'),
    'https://open.spotify.com/embed/album/0gMoOLPKG4aXONDKFnSogc?theme=0',
  )
  await button('Compact player').click()
  assert.equal(await embed.getAttribute('height'), '152')
  await button('Story sound').click()
  await p.locator('.sound[aria-busy="false"]').waitFor()
  assert.equal(await p.locator('.ost-player').count(), 0)
  await p.locator('.cover .down').click()
  await at(1)
  await button('All projects').click()
  assert.equal(await p.locator('dialog .project').count(), 6)
  await p.keyboard.press('Escape')
  await button('Guide the airship').click()
  const verdict = p.locator('.sources output')
  await verdict.getByText(/Conflicting/).waitFor()
  await button('Send report').click()
  await p.getByText(/holds position/).waitFor()
  await p.locator('.sources input').first().uncheck()
  await verdict.getByText(/Contradicted/).waitFor()
  await button('Send report').click()
  await p.getByText(/lands safely/).waitFor()
  await p.locator('.backup input').uncheck()
  await button('Send report').click()
  await p.getByText(/No compatible worker/).waitFor()
  await p.keyboard.press('Escape')
  await button('Story sound').click()
  assert.equal(await button('Story sound').getAttribute('aria-pressed'), 'false')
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
  await button('Anime OST').click()
  await button('Close soundtrack').click()
  assert.equal(await p.locator('.ost-player').count(), 0)
  await button('Menu').click()
  await p.locator('dialog').getByText('Experience').click()
  await p.waitForURL('**/#experience')
  await at(3)
  await button('My experience').click()
  assert.equal(await p.locator('.history').count(), 3)
  await p.keyboard.press('Escape')
  await shot('phone-history')
  await p.keyboard.press('Control+k')
  await p.getByRole('searchbox').fill('contact')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/#contact')
  await at(4)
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
  await mouse.locator('.actor.ready').waitFor()
  const platform = await mouse.locator('.rampart').boundingBox()
  assert.ok(
    Math.abs(platform.y + platform.height * 0.43 - 720 * 0.865) < 2,
    'Boots must meet the rampart',
  )
  await mouse.evaluate(() => {
    const cover = document.querySelector('.cover')
    window.fades = []
    function sample() {
      window.fades.push(Number(cover.style.opacity))
      if (window.fades.length < 180 && Number(cover.style.opacity) > 0) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await mouse.mouse.wheel(0, 300)
  await mouse.waitForFunction(
    () =>
      document.querySelector('.actor.ready') &&
      Number(document.querySelector('.cover').style.opacity) < 0.5,
    null,
    { timeout: 4000 },
  )
  await mouse.waitForFunction(() => window.fades.some((n) => n > 0 && n < 1), null, { timeout: 1500 })
  await mouse.mouse.click(300, 181)
  await mouse.waitForTimeout(80)
  await mouse.screenshot({ path: '.cache/page-turn.png' })
  await mouse.waitForFunction(() => Math.abs(scrollY - 720) <= 1, null, { timeout: 3500 })
  await mouse.mouse.wheel(0, -110)
  await mouse.waitForFunction(() => scrollY <= 1, null, { timeout: 3500 })
  const homeReady = () =>
    mouse.waitForFunction(
      () => scrollY === 0 && Number(document.querySelector('.cover').style.opacity) === 1,
      null,
      { timeout: 3000 },
    )
  await homeReady()
  // Reverse in the middle of the automatic completion, then try a burst.
  await mouse.mouse.wheel(0, 120)
  await mouse.waitForFunction(() => scrollY > 145, null, { timeout: 2500 })
  await mouse.mouse.wheel(0, -165)
  await homeReady()
  for (let i = 0; i < 4; i++) await mouse.mouse.wheel(0, 45)
  await mouse.waitForFunction(
    () => scrollY === 720 && Number(document.querySelector('.projects').style.opacity) === 1,
    null,
    { timeout: 3000 },
  )
  await mouse.emulateMedia({ reducedMotion: 'reduce' })
  await mouse.locator('nav a[href="/#main"]').click()
  await mouse.waitForFunction(() => !scrollY && document.querySelector('.cover').style.transform === '')
  await mouse.emulateMedia({ reducedMotion: 'no-preference' })
  await mouse.locator('nav a[href="/#work"]').click()
  await mouse.locator('.ride[data-chapter="1"]').waitFor({ timeout: 3000 })
  await mouse.locator('.command a[href="#achievements"]').click()
  await mouse.waitForFunction(
    () => {
      const el = document.getElementById('achievements')
      return (
        el.getBoundingClientRect().top > 80 &&
        el.getBoundingClientRect().bottom < innerHeight &&
        Number(el.closest('.spread').style.opacity) > 0.98
      )
    },
    null,
    { timeout: 3000 },
  )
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
  assert.ok(
    await phone
      .locator('.vista')
      .first()
      .evaluate((el) => el.style.transform.includes('rotate(')),
  )
  await touch('touchEnd')
  await phone.waitForTimeout(1750)
  assert.equal(await phone.locator('.ride').getAttribute('data-chapter'), '1')
  for (const [width, height] of [
    [393, 852],
    [320, 568],
    [844, 390],
    [768, 1024],
    [1280, 720],
  ]) {
    await phone.setViewportSize({ width, height })
    for (const i of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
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
  await phone.setViewportSize({ width: 320, height: 568 })
  for (const id of ['education', 'main', 'certifications', 'coursework', 'achievements']) {
    await phone.goto(url + '#' + id)
    await phone.waitForFunction(
      (id) => {
        const el = document.getElementById(id)
        const y = el.getBoundingClientRect().top
        return (
          y >= (id === 'main' ? -1 : 69) &&
          y < innerHeight - 90 &&
          Number(el.closest('.page').querySelector('.spread').style.opacity) > 0.98
        )
      },
      id,
      { timeout: 3000 },
    )
  }
  await phone.evaluate(() => scrollTo(0, document.querySelector('#experience').offsetTop + 125))
  await phone.waitForTimeout(850)
  assert.equal(
    await phone.evaluate(() => scrollY - document.querySelector('#experience').offsetTop),
    125,
    'Reading a long chapter should not trigger a snap',
  )
  assert.deepEqual(errors, [])
  console.log('Portfolio browser checks passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
