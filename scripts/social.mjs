import { chromium } from 'playwright-core'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4284 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('.playing').waitFor()
  await page.addStyleTag({
    content:
      'header,.actions,.hud{display:none}.scene-sky .lines{margin-bottom:11vh}h1{font-size:120px}.lines .role{margin-top:20px}',
  })
  await page.evaluate(async () => {
    await document.fonts.ready
    await document.querySelector('.scene-sky img').decode()
  })
  await page.screenshot({ path: 'public/social.png' })
} finally {
  await browser.close()
  server.httpServer.close()
}
