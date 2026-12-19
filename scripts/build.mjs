import { build } from 'vite'
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
await build()
await build({
  build: {
    ssr: 'web/render.tsx',
    outDir: '.cache/render',
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { renderPages } = await import('../.cache/render/render.mjs')
const template = await readFile('dist/index.html', 'utf8')
// Vercel's generated production URL can still be a vercel.app alias.
const origin = new URL(process.env.SITE_URL || 'https://www.omiiii.me').origin
const pages = renderPages(origin)
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const { path, url, title, description, content, schema } of pages) {
  const dir = join('dist', path)
  await mkdir(dir, { recursive: true })
  const metadata = [
    '<meta name="description" content="' + esc(description) + '">',
    '<link rel="canonical" href="' + esc(url) + '">',
    '<meta property="og:url" content="' + esc(url) + '">',
    '<meta property="og:site_name" content="Om Apar">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(description) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:image" content="' + esc(origin) + '/social.png">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n')
  await writeFile(
    join(dir, 'index.html'),
    template
      .replace(/<title>.*?<\/title>/, '<title>' + esc(title) + '</title>')
      .replace('<!--metadata-->', () => metadata)
      .replace('<!--content-->', () => content),
  )
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(({ url }) => '  <url><loc>' + esc(url) + '</loc></url>'),
  '</urlset>',
].join('\n')
await writeFile('dist/sitemap.xml', sitemap + '\n')
await appendFile('dist/robots.txt', '\nSitemap: ' + origin + '/sitemap.xml\n')
