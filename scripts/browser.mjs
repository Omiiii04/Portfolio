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
  const stopped = (page, id) => page.locator('.deck[data-stop="' + id + '"]').waitFor({ timeout: 3000 })
  await stopped(mouse, 'main')
  await mouse.waitForSelector('#opening', { state: 'detached' })
  await mouse.mouse.wheel(0, 300)
  await mouse.waitForFunction(() => {
    const opacity = Number(document.querySelector('.cover').style.opacity)
    return opacity > 0 && opacity < 1
  }, null, { timeout: 1500 })
  await mouse.screenshot({ path: '.cache/page-turn.png' })
  await stopped(mouse, 'work')
  await mouse.mouse.wheel(0, -110)
  await stopped(mouse, 'main')
  await mouse.mouse.wheel(0, 120)
  await mouse.locator('[data-moving]').waitFor()
  await mouse.waitForTimeout(210)
  await mouse.mouse.wheel(0, -165)
  await stopped(mouse, 'main')
  for (let i = 0; i < 4; i++) await mouse.mouse.wheel(0, 45)
  await stopped(mouse, 'work')
  await mouse.emulateMedia({ reducedMotion: 'reduce' })
  await mouse.locator('nav a[href="/#main"]').click()
  await mouse.waitForFunction(() => !scrollY && !document.querySelector('.deck'))
  assert.equal(await mouse.locator('[data-entry][hidden]').count(), 0)
  await mouse.emulateMedia({ reducedMotion: 'no-preference' })
  await mouse.locator('nav a[href="/#work"]').click()
  await stopped(mouse, 'work')
  await mouse.locator('.command a[href="#achievements"]').click()
  await stopped(mouse, 'experience')
  assert.ok(await mouse.locator('#achievements').isVisible())
  await mouse.keyboard.press('End')
  await stopped(mouse, 'contact')
  await mouse.waitForTimeout(925)
  await mouse.screenshot({ path: '.cache/harbor.png' })
  await mouse.context().grantPermissions(['clipboard-write', 'clipboard-read'])
  await mouse.locator('.outro .copy').click()
  await mouse.getByRole('button', { name: 'Copied' }).waitFor()
  assert.equal(await mouse.evaluate(() => navigator.clipboard.readText()),
    await mouse.locator('.outro .email a').textContent())
  await mouse.keyboard.press('Home')
  await stopped(mouse, 'main')
  await mouse.close()

  const phone = await browser.newPage({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  phone.setDefaultTimeout(4000)
  phone.on('pageerror', (e) => errors.push(e.message))
  // Hold one real image, then fail it. A missing asset must release the loader.
  let release
  const blocked = new Promise((resolve) => { release = resolve })
  await phone.route('**/heading.webp', async (route) => {
    await blocked
    await route.abort()
  }, { times: 1 })
  await phone.goto(url, { waitUntil: 'domcontentloaded' })
  await phone.waitForFunction(() => {
    const el = document.querySelector('#opening')
    const fraction = Number(el?.style.getPropertyValue('--loaded'))
    return el && !el.hidden && fraction > 0 && fraction < 1
  })
  await phone.screenshot({ path: '.cache/runner.png', scale: 'css' })
  release()
  await phone.waitForSelector('#opening', { state: 'detached' })
  await phone.reload()
  await phone.waitForSelector('#opening', { state: 'detached' })
  await stopped(phone, 'main')
  const session = await phone.context().newCDPSession(phone)
  const touch = (type, y) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }],
    })
  await touch('touchStart', 710)
  for (let step = 1; step <= 10; step++) {
    await touch('touchMove', 710 - 55 * step)
    await phone.waitForTimeout(28)
  }
  await touch('touchEnd')
  await phone.screenshot({ path: '.cache/motion.png' })
  await stopped(phone, 'work')
  await phone.keyboard.press('PageDown')
  await stopped(phone, 'skills')
  await phone.keyboard.press('PageDown')
  await phone.locator('#skills .turns span').getByText(/^2 /).waitFor()
  await stopped(phone, 'skills')
  await phone.keyboard.press('PageUp')
  await phone.locator('#skills .turns span').getByText(/^1 /).waitFor()
  await stopped(phone, 'skills')

  const ids = ['main', 'work', 'skills', 'experience', 'contact']
  for (const [width, height] of [
    [393, 852], [320, 568], [844, 390], [568, 320], [768, 1024],
    [1280, 720], [1440, 900], [1920, 1080],
  ]) {
    await phone.setViewportSize({ width, height })
    await phone.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height])
    for (const id of ids) {
      await phone.locator('nav a[href="/#' + id + '"]').click()
      await stopped(phone, id)
      const page = phone.locator('#' + id)
      const seen = new Set()
      const count = await page.locator('[data-entry]').count()
      const total = await page.evaluate((el) => Number(el.querySelector('.turns span')?.textContent.split('/')[1] || 1))
      for (let n = 1; n <= total; n++) {
        if (n > 1) {
          await page.getByRole('button', { name: 'Next page' }).click()
          await stopped(phone, id)
        }
        const info = await page.evaluate((el) => {
          const bounds = (node) => node.getBoundingClientRect()
          const spread = el.querySelector('.spread')
          const top = bounds(document.querySelector('header')).bottom
          const dock = bounds(document.querySelector('nav'))
          const bottom = dock.width > innerWidth / 2 ? dock.top : innerHeight
          const body = spread.firstElementChild
          const entries = [...el.querySelectorAll('[data-entry]')]
          const visible = entries.flatMap((entry, i) => entry.offsetHeight ? [i] : [])
          const controls = [...el.querySelectorAll('a,button,h2,h3,article,section,li,p,.turns,.fieldbook')]
          const clipped = controls.filter((node) => {
            if (!node.offsetHeight) return false
            const r = bounds(node)
            return r.left < -1 || r.right > innerWidth + 1 || r.top < top - 2 || r.bottom > bottom + 2
          }).map((node) => node.className || node.tagName)
          return {
            visible, clipped,
            fits: !el.inert && spread.style.opacity === '1' &&
              document.documentElement.scrollWidth === innerWidth &&
              body.scrollHeight <= body.clientHeight + 1 && body.scrollWidth <= body.clientWidth + 1,
          }
        })
        const label = width + 'x' + height + ' ' + id + ' page ' + n
        assert.deepEqual(info.clipped, [], label)
        assert.ok(info.fits, label)
        for (const index of info.visible) {
          assert.ok(!seen.has(index), 'Repeated entry on ' + label)
          seen.add(index)
        }
        if (width === 393 && id === 'experience')
          await phone.screenshot({ path: '.cache/experience-' + n + '.png', scale: 'css' })
      }
      assert.equal(seen.size, count, 'Missing entry in ' + id)
    }
  }
  await phone.setViewportSize({ width: 320, height: 568 })
  await phone.waitForFunction(() => innerWidth === 320 && innerHeight === 568)
  for (const id of ['education', 'main', 'certifications', 'coursework', 'achievements']) {
    console.log('Checking #' + id)
    await phone.goto(url + '#' + id)
    await phone.waitForFunction((id) => {
      const el = document.getElementById(id)
      const r = el.getBoundingClientRect()
      return !el.closest('.page').inert && el.offsetHeight &&
        r.top >= (id === 'main' ? -1 : 69) && r.bottom <= (id === 'main' ? innerHeight : innerHeight - 65) &&
        !document.querySelector('[data-moving]')
    }, id)
  }
  await phone.setViewportSize({ width: 844, height: 390 })
  await phone.waitForTimeout(150)
  assert.ok(await phone.locator('#achievements').isVisible())
  await phone.close()

  assert.deepEqual(errors, [])
  console.log('Portfolio browser checks passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
