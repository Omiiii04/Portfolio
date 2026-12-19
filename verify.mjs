import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { verdict, route } from './web/scenarios.ts'

for (let mask = 0; mask < 8; mask++) {
  const flags = [1, 2, 4].map((bit) => Boolean(mask & bit))
  assert.equal(route(0, flags).target, flags[0] ? 0 : flags[2] ? 2 : undefined)
  assert.equal(route(1, flags).target, flags[1] ? 1 : flags[2] ? 2 : undefined)
  assert.equal(route(2, flags).target, flags[2] ? 2 : undefined)
  if (flags.filter(Boolean).length < 2) assert.equal(verdict(0, flags)[0], 'Unverified')
}
assert.equal(verdict(0, [true, true, false])[0], 'Supported')
assert.equal(verdict(1, [false, true, true])[0], 'Contradicted')
assert.equal(verdict(1, [true, true, true])[0], 'Conflicting')
assert.equal(verdict(2, [false, true, true])[0], 'Contradicted')
assert.equal(verdict(2, [true, true, true])[0], 'Conflicting')
const portfolio = readFileSync('src/data/portfolio.ts', 'utf8')
for (const id of ['osint', 'inference', 'agents', 'photo']) assert.ok(portfolio.includes(id + ':'))
assert.ok(portfolio.includes('export function answerQuery('))
const tokens = readFileSync('src/theme/tokens.ts', 'utf8')
for (const item of [
  'pressScale: 0.96',
  'pressMs: 150',
  'staggerMs: 100',
  'function rubberband(',
  'function projectMomentum(',
])
  assert.ok(tokens.includes(item))
if (existsSync('dist/index.html')) {
  const origin = new URL(process.env.SITE_URL || 'https://www.omiiii.me').origin
  const files = ['', 'work/claim-verification/', 'work/distributed-inference/']
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]),
    files.map((file) => origin + '/' + file),
  )
  const robots = readFileSync('dist/robots.txt', 'utf8')
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.match(robots, /^Allow: \/$/m)
  for (const file of files) {
    const html = readFileSync('dist/' + file + 'index.html', 'utf8')
    const url = origin + '/' + file
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'))
    assert.ok(html.includes('<meta property="og:url" content="' + url + '">'))
    const { '@graph': graph } = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
    const page = graph.find((entry) => entry['@type'] === (file ? 'WebPage' : 'ProfilePage'))
    assert.equal(page.url, url)
    const person = file ? page.author : page.mainEntity
    assert.equal(person['@id'], origin + '/#person')
    assert.equal(person.name, 'Om Apar')
    assert.equal(person.alternateName, 'Om Ravindra Apar')
    if (!file) {
      assert.equal(graph.find((entry) => entry['@type'] === 'WebSite').url, url)
      assert.match(html, /<p class="intro">[^<]*Om Ravindra Apar/)
    }
    assert.match(html, /<h1[ >]/)
    assert.match(html, /og:description/)
    assert.match(html, /Om-Apar-Resume.pdf/)
    const script = html.match(/<script[^>]*src="([^"]+)"/)[1]
    assert.ok(readFileSync('dist' + script).length > 100000)
  }
  for (const asset of [
    'social.png',
    'signal.mp3',
    'reprise.mp3',
    'turn.webp',
    'run.webp',
    'jump.webp',
    'watch.webp',
    'ledge.webp',
    'heading.webp',
    ...['citadel', 'roofs', 'street', 'workshop', 'harbor'].flatMap((n) => [
      n + '.webp',
      n + '-small.webp',
    ]),
    'Om-Apar-Resume.pdf',
  ])
    assert.ok(readFileSync('dist/' + asset).length > 10000)
}
console.log('Scenario, shared data and static output checks passed')
