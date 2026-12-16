import test from 'node:test'
import assert from 'node:assert/strict'
import { build, widgets } from './model.js'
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
