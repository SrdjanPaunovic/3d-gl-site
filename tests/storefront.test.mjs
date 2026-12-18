import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer, preview } from 'vite'

test('public landing pages and private routes serve the correct initial HTML', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.httpServer.close())
  const read = async path => {
    const response = await fetch(server.resolvedUrls.local[0] + path)
    assert.equal(response.status, 200)
    return response.text()
  }
  const sitemap = await read('sitemap.xml')
  assert.equal(sitemap.match(/<loc>/g).length, 4)
  assert.match(await read('robots.txt'), /Sitemap: https:\/\/3dgadgetslab.com\/sitemap.xml/)
  const titles = new Set()
  for (const slug of ['', 'shop', 'sign', 'gift-card']) {
    const url = 'https://3dgadgetslab.com/' + slug
    const html = await read(slug + '?utm_source=instagram&fbclid=test')
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'))
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    assert.ok(html.includes('property="og:url" content="' + url + '"'))
    assert.doesNotMatch(html, /noindex|fbclid|utm_source/)
    const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1])
    assert.equal(schema.url, url)
    titles.add(schema.name)
  }
  assert.equal(titles.size, 4)
  for (const slug of ['cart', 'checkout', 'admin/login', 'order?id=test', 'sign/editor.html']) {
    assert.match(await read(slug), /noindex/)
  }
})

test('Meta opt-in, navigation, cart values and revocation', async t => {
  const server = await createServer({
    configFile: false, envFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    define: { 'import.meta.env.VITE_META_PIXEL_ID': '"123456"' }
  })
  t.after(() => server.close())
  const scripts = []
  globalThis.window = {}
  globalThis.document = { createElement: () => ({}), head: { append: script => scripts.push(script) } }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: () => null, setItem: () => {} }
  })
  const { visit, chooseMarketing, added, track } = await server.ssrLoadModule('/src/marketing.ts')
  visit('/shop')
  chooseMarketing(false)
  visit('/sign')
  assert.equal(scripts.length, 0)
  chooseMarketing(true)
  visit('/sign/')
  added('sign-v1', 1200, 2)
  visit('/checkout')
  track('Purchase', { currency: 'RSD', value: 2850 })
  visit('/admin')
  visit('/order')
  chooseMarketing(false)
  visit('/shop')
  assert.equal(scripts.length, 1)
  const events = window.fbq.queue.filter(([method]) => method === 'track')
  assert.deepEqual(events.map(([, name]) => name), ['PageView', 'ViewContent', 'AddToCart', 'PageView', 'Purchase'])
  assert.equal(events[2][2].value, 2400)
  assert.equal(events[4][2].value, 2850)
  assert.deepEqual(window.fbq.queue.at(-1), ['consent', 'revoke'])
})

test('gift display colors preserve the stored catalog values for checkout', async t => {
  const server = await createServer({
    configFile: false, envFile: false, server: { middlewareMode: true, hmr: false, watch: null }
  })
  t.after(() => server.close())
  const { giftDisplayColor, template, validateGiftDesign } = await server.ssrLoadModule('/src/utils/giftDesign.ts')
  const design = template(0, true)
  assert.equal(giftDisplayColor(design.background), '#402a22')
  assert.equal(giftDisplayColor(design.ink), '#e7d6b7')
  for (const hex of ['#000000', '#603d0b', '#ffffff', '#2375b3']) {
    assert.equal(giftDisplayColor(hex), hex)
  }
  assert.ok(validateGiftDesign(design, {
    'Boja kartice': { colorHex: '#0e0a09' }, 'Boja teksta': { colorHex: '#dd955a' }
  }))
})

test('all gift templates and their decorations match the checkout schema', async t => {
  const server = await createServer({
    configFile: false, envFile: false, server: { middlewareMode: true, hmr: false, watch: null }
  })
  t.after(() => server.close())
  const { template, occasions, giftKinds, addDecoration, validateGiftDesign } =
    await server.ssrLoadModule('/src/utils/giftDesign.ts')
  for (const sr of [true, false]) {
    for (const index of occasions.keys()) {
      const initial = template(index, sr)
      const count = initial.decorations.length
      assert.ok(validateGiftDesign(initial))
      let design = initial
      for (const kind of [...giftKinds, 'star', 'flower']) {
        design = addDecoration(design, kind)
        assert.ok(validateGiftDesign(design))
      }
      assert.equal(initial.decorations.length, count)
      assert.equal(design.decorations.length, 8)
    }
  }
})
