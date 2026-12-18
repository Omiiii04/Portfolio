import { chromium } from 'playwright-core'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4284 } })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('.cover').waitFor()
  await page.addStyleTag({
    content:
      'header,.bio-links,.bio .go,.seal{display:none}.cover h1{top:7%;height:46%}.cover .bio{bottom:15%;width:25%}.bio h2{font-size:34px}.bio p{font-size:19px}',
  })
  await page.evaluate(async () => {
    await document.fonts.ready
    await document.querySelector('.portrait img').decode()
  })
  await page.screenshot({ path: 'public/social.png' })
} finally {
  await browser.close()
  server.httpServer.close()
}
