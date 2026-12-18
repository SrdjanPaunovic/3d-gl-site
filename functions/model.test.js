import test from 'node:test'
import assert from 'node:assert/strict'
import { build, widgets, fonts, letters, scripts, supports } from './model.js'
import { upright } from './stand.js'
import { volume, quote, roundPrice } from './pricing.js'
const sign = {
  version: 1,
  name: 'Mila',
  initial: '',
  letterType: 'lattice',
  letterFont: 0,
  nameFont: 0,
  letterHeight: 120,
  depth: 18,
  cell: 8,
  bar: 1.6,
  outline: 2,
  inset: 0,
  thick: 1.2,
  pattern: 'diamond',
  latticePos: 'front',
  backPlate: true,
  nameSize: 46,
  cShell: '#1f7a86',
  cName: '#f4ecdc',
  cOutline: '#1b232b',
  cLattice: '#f4ecdc',
  position: { x: 0, y: -12, rot: 8 },
  widgets: [],
}
test('saved font indices stay stable and new fonts print Serbian names', () => {
  assert.deepEqual(fonts.slice(0, 14).map(f => f.label), [
    'Lilita One', 'Luckiest Guy', 'Titan One', 'Bungee', 'Alfa Slab One',
    'Rubik Black', 'Russo One', 'Patua One', 'Style Script', 'Damion',
    'Pacifico', 'Lobster', 'Dancing Script', 'Kaushan Script',
  ])
  assert.deepEqual(letters.slice(0, 8), fonts.slice(0, 8))
  assert.deepEqual(scripts.slice(0, 7), [...fonts.slice(8, 14), fonts[7]])
  const alphabet = 'ČĆĐŠŽАБВГДЂЕЖЗИЈКЛЉМНЊОПРСТЋУФХЦЧЏШ'
  assert.deepEqual(fonts.slice(14, 24).map(f => f.label), [
    'Nunito', 'Montserrat', 'Roboto Slab', 'Exo 2', 'Unbounded', 'Oswald',
    'Playpen Sans', 'Shantell Sans', 'Balsamiq Sans', 'Alegreya',
  ])
  assert.deepEqual(scripts.slice(7, 17), [...fonts.slice(20, 24), ...fonts.slice(14, 20)])
  assert.deepEqual(scripts.slice(17), fonts.slice(24))
  for (const face of fonts.slice(14)) {
    assert.ok(supports(face, alphabet + alphabet.toLowerCase()), face.label)
    const letterFont = letters.includes(face) ? letters.indexOf(face) : 8
    const design = { ...sign, version: 2, stand: true, letterFont, nameFont: scripts.indexOf(face) }
    const { parts, issue } = build(design)
    assert.equal(issue, '', face.label)
    for (const key of ['shell', 'nameTop']) assertClosed(parts.find(p => p.key === key).tris)
    assert.ok(quote({ ...design, name: 'Мила' }) > 0)
    assert.ok(quote({ ...design, name: 'Đorđe' }) > 0)
  }
})
test('volume, rounding and parts', () => {
  assert.equal(roundPrice(2142), 2200)
  assert.equal(roundPrice(2200), 2200)
  assert.equal(volume([1, 0, 0, 0, 1, 0, 0, 0, 1]), 1 / 6)
  const m = build(sign)
  assert.equal(m.issue, '')
  assert.deepEqual(
    m.parts.map((p) => p.key),
    ['shell', 'lattice', 'nameBase', 'nameTop'],
  )
  for (const part of m.parts) assert.ok(volume(part.tris) > 0)
  assert.ok(quote(sign) > 0)
  assert.ok(quote({ ...sign, letterType: 'solid' }) > quote(sign))
})
test('all widgets produce parts', () => {
  for (const [kind, [, text, icon]] of Object.entries(widgets)) {
    const w = {
      id: 'w1',
      kind,
      text,
      icon,
      font: 0,
      size: 13,
      style: icon === 'none' ? 'tag' : 'shape',
      position: { x: -34, y: 37, rot: 0 },
    }
    const m = build({ ...sign, widgets: [w] })
    assert.equal(m.issue, '', kind + ' ' + m.issue)
    assert.ok(m.parts.some((p) => p.key === 'w1Base'))
  }
})
test('reject invalid designs', () => {
  for (const bad of [
    { cell: 0 },
    { name: '' },
    { position: { x: 200, y: 200, rot: 0 } },
    { initial: '@' },
    { widgets: Array(10).fill({}) },
  ])
    assert.throws(() => quote({ ...sign, ...bad }))
})

import { order } from './order.js'
import { I0, P0 } from './vendor.js'
test('print exports for recessed letters', () => {
  const { parts } = build({ ...sign, inset: 0.8 })
  for (const p of parts) {
    const stl = P0(p.tris)
    assert.equal(stl.byteLength, 84 + (50 * p.tris.length) / 9)
    assert.equal(
      new DataView(stl.buffer).getUint32(80, true),
      p.tris.length / 9,
    )
  }
  const xml = I0(
    parts.map((p) => ({ ...p, color: '#ffeecc', t: [0, 0, 0], r: 0 })),
  )
  assert.equal(xml.match(/<mesh>/g).length, parts.length)
})
test('mixed checkout reprices all lines and preserves the design', async () => {
  const price = quote(sign)
  const items = [
    { productId: 'sign-v1', design: sign, quantity: 2, price },
    {
      productId: 'sku',
      quantity: 1,
      variants: { Color: { value: 'Blue', priceModifier: -500 } },
      price: 350,
    },
  ]
  const load = async () => ({
    name: 'Sample',
    price: 300,
    variants: { Color: [{ value: 'Blue', priceModifier: 50 }] },
  })
  const customer = {
    name: 'Test',
    email: 'test@example.com',
    phone: '123',
    address: '1',
    city: 'Test',
  }
  const body = { customer, items, total: price * 2 + 350 + 450 }
  const result = await order(body, load)
  assert.deepEqual(result.items[0].design, sign)
  assert.equal(result.shipping, 450)
  await assert.rejects(order({ ...body, total: 1 }, load))
  items[0].price = 1
  await assert.rejects(order(body, load))
})

test('a round sign gets a flat, closed, separately priced cradle', () => {
  const round = { ...sign, name: 'Olga', stand: true }
  const { parts, info, issue } = build(round)
  assert.equal(issue, '')
  const { tris } = parts.find(p => p.key === 'stand')
  const shell = upright(parts[0].tris, { t: [0, 0, 0], r: 0 }, info)
  assert.ok(Math.abs(Math.min(...shell.filter((_, i) => i % 3 === 2)) - 4) < 0.001)
  assert.equal(P0(tris).byteLength, 84 + (50 * tris.length) / 9)
  const heights = tris.filter((_, i) => i % 3 === 2)
  assert.equal(Math.min(...heights), 0)
  assert.equal(Math.max(...heights), info.stand.height)
  assert.ok(heights.includes(4))
  assert.ok(volume(tris) > info.stand.w * info.stand.h * 4)
  assert.ok(volume(tris) < info.stand.w * info.stand.h * info.stand.height)
  assert.ok(quote(round) > quote({ ...round, stand: false }))
  assert.throws(() => quote({ ...round, stand: 'true' }))
  assert.throws(() => quote({ ...round, position: { x: 0, y: -48, rot: 0 } }), /above the stand/)
  assertClosed(tris)
})

function assertClosed(tris) {
  const edges = new Map()
  for (let i = 0; i < tris.length; i += 9) {
    const vertices = [0,3,6].map(j => tris.slice(i+j,i+j+3).join(','))
    vertices.forEach((a, j) => {
      const b = vertices[(j+1)%3]
      const key = [a,b].sort().join('/')
      edges.set(key,(edges.get(key) || 0) + 1)
    })
  }
  assert.deepEqual([...new Set(edges.values())],[2])
}

test('flat stand pins fit hidden sockets in solid and lattice letters', () => {
  const cache = new Map()
  for (const [initial, letterType, count] of [['O','lattice',1], ['M','solid',2], ['A','lattice',2]]) {
    const design = { ...sign, initial, letterType, version: 2, stand: true }
    const { info, parts } = build(design, cache)
    assert.equal(info.stand.pins, count)
    assert.equal(info.stand.height, 4)
    const base = parts.at(-1).tris
    const letter = upright(parts[0].tris, { t: [0,0,0], r: 0 }, info)
    assertClosed(base)
    assertClosed(letter)
    assert.ok(volume(base) < volume(build({ ...design, version: 1 }).parts.at(-1).tris))
    const corners = (tris, height) => {
      const points = new Set()
      for (let i = 0; i < tris.length; i += 3)
        if (Math.abs(tris[i+2] - height) < 0.001)
          points.add([tris[i],tris[i+1]].map(x => Math.round(x*100)).join(','))
      return [...points].map(pair => pair.split(',').map(Number))
    }
    const tips = corners(base, 9)
    const pegs = corners(base, 8.4).filter(([x,y]) => !tips.some(([a,b]) => x === a && y === b))
    const holes = corners(letter, 9.4)
    assert.equal(pegs.length, count * 4)
    for (const [x,y] of pegs)
      assert.ok(holes.some(([a,b]) => Math.abs(x-a) === 20 && Math.abs(y-b) === 20))
    const plain = build({ ...design, stand: false }, cache)
    assert.deepEqual(plain.parts[0].tris, build({ ...design, stand: false }).parts[0].tris)
    assert.notDeepEqual(plain.parts[0].tris, parts[0].tris)
  }
})

test('base finish survives checkout and 3MF export without changing the price', async () => {
  const { partColor } = await import('./model.js')
  const design = { ...sign, stand: true, cStand: '#fa70aa' }
  const { parts } = build(design)
  const grams = parts.reduce((sum, part) => sum + volume(part.tris), 0) * 1.24 / 1000
  const price = quote(design)
  assert.equal(price, roundPrice(grams * 10))
  assert.equal(price, quote({ ...sign, stand: true }))
  assert.equal(partColor(sign, 'stand'), sign.cShell)
  assert.throws(() => quote({ ...design, cStand: 'pink' }))
  const result = await order({
    customer: { name: 'Test', email: 'test@example.com', phone: '123', city: 'Test', address: '1' },
    items: [{ productId: 'sign-v1', quantity: 1, price, design }],
    total: price + 450,
  })
  const saved = result.items[0].design
  const xml = I0(build(saved).parts.map(p => ({
    ...p, color: partColor(saved, p.role), r: 0, t: [0, 0, 0],
  })))
  assert.match(xml, /name="Letter shell" displaycolor="#1F7A86FF"/)
  assert.match(xml, /name="Display stand" displaycolor="#FA70AAFF"/)
})
