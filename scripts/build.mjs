import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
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
const { pages } = await import('../.cache/render/render.mjs')
const template = await readFile('dist/index.html', 'utf8')
const origin =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : '')
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const { path, title, description, content, profile } of pages) {
  const dir = join('dist', path)
  await mkdir(dir, { recursive: true })
  const base = origin.replace(/\/$/, '')
  const metadata = [
    '<meta name="description" content="' + esc(description) + '">',
    '<meta property="og:title" content="' + esc(title) + '">',
    '<meta property="og:description" content="' + esc(description) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:image" content="' + esc(base) + '/social.png">',
    '<meta name="twitter:card" content="summary_large_image">',
    base
      ? '<link rel="canonical" href="' +
        esc(base + path) +
        '"><meta property="og:url" content="' +
        esc(base + path) +
        '">'
      : '',
    '<script type="application/ld+json">' + JSON.stringify(profile) + '</script>',
  ].join('\n')
  await writeFile(
    join(dir, 'index.html'),
    template
      .replace(/<title>.*?<\/title>/, '<title>' + esc(title) + '</title>')
      .replace('<!--metadata-->', metadata)
      .replace('<!--content-->', () => content),
  )
}
