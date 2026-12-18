import assert from 'node:assert/strict'
import test from 'node:test'
import sign from '../src/signExample.json' with { type: 'json' }
import { giftFonts, giftProductId, validateGiftDesign } from './gift.js'
import { order } from './order.js'
import { quote } from './pricing.js'

const design = {
  text: 'Za novi dom\nСрећно!', font: 'Nunito', align: 'center',
  size: 32, rotation: 0, x: 242, y: 104,
  background: '#634737', ink: '#ffebcd',
  decorations: [{ kind: 'house', x: 40, y: 48, size: 50, rotation: 15 }],
}
const customer = { name: 'Test', email: 'test@example.com', phone: '1', address: '1', city: 'Test' }
const product = {
  name: 'Card', price: 650, variants: {
    'Boja kartice': [{ value: 'Dark Brown', colorHex: '#634737' }],
    'Boja teksta': [{ value: 'Krem', colorHex: '#FFEBCD', priceModifier: 50 }],
  },
}
const card = {
  productId: giftProductId, giftDesign: design, quantity: 2, price: 700,
  variants: { 'Boja kartice': { value: 'Dark Brown' }, 'Boja teksta': { value: 'Krem' } },
}

test('gift orders preserve handwritten fonts for Serbian messages', async () => {
  for (const font of ['Marck Script', 'Caveat', 'Great Vibes', 'Bad Script', 'Comforter', 'Pacifico', 'Lobster']) {
    assert.ok(giftFonts.includes(font))
    const giftDesign = { ...design, font, text: 'Đorđe i Željka\nСрећно!' }
    const result = await order({ customer, items: [{ ...card, giftDesign }], total: 1850 }, () => product)
    assert.deepEqual(result.items[0].giftDesign, giftDesign)
  }
})

test('gift orders use catalog variants and preserve the complete layout', async () => {
  const body = { customer, items: [card], total: 1850 }
  const result = await order(body, () => product)
  assert.deepEqual(result.items[0].giftDesign, design)
  assert.equal(result.items[0].price, 700)
  for (const change of [
    { productId: 'another-product' }, { price: 650 }, { variants: {} },
    { giftDesign: { ...design, ink: '#123456' } },
  ]) {
    await assert.rejects(order({ ...body, items: [{ ...card, ...change }] }, () => product))
  }
})

test('mixed gift and sign orders preserve both designs', async () => {
  const price = quote(sign)
  const items = [card, { productId: 'sign-v1', design: sign, quantity: 1, price }]
  const subtotal = price + 1400
  const total = subtotal + (subtotal < 6000 ? 450 : 0)
  const result = await order({ customer, items, total }, () => product)
  assert.deepEqual(result.items[0].giftDesign, design)
  assert.deepEqual(result.items[1].design, sign)
})

test('rejects malformed card layouts before rendering', () => {
  for (const change of [
    { text: ' ' }, { text: 'a\nb\nc\nd' }, { text: 'a'.repeat(81) },
    { size: 97 }, { rotation: -31 }, { x: NaN }, { y: 200 },
    { font: 'unknown' }, { ink: 'url(x)' }, { ink: design.background },
    { decorations: [null] }, { decorations: Array(9).fill(design.decorations[0]) },
    { decorations: [{ ...design.decorations[0], kind: 'unknown' }] },
    { unexpected: true },
  ]) assert.equal(validateGiftDesign({ ...design, ...change }), false)
})
