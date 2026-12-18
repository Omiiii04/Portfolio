import { chromium } from 'playwright-core'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4284 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('.cover').waitFor()
  await page.locator('.actor.ready').waitFor()
  await page.addStyleTag({
    content: 'header,.links,.down,.cinders{display:none!important}.cover{padding-block:0!important}',
  })
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('.cover img,.vista')].map((img) => img.decode()))
  })
  await page.screenshot({ path: 'public/social.png' })
} finally {
  await browser.close()
  server.httpServer.close()
}
