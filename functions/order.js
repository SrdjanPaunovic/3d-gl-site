import { quote } from './pricing.js'
import { validateGiftDesign, giftProductId } from './gift.js'

function requireValid(condition) {
  if (!condition) throw new Error('Invalid order')
}
async function catalogItem(item, load) {
  requireValid(
    typeof item.productId === 'string' && /^[\w-]{1,128}$/.test(item.productId),
  )
  const product = await load(item.productId)
  const groups = Array.isArray(product.variants)
    ? product.variants
    : Object.entries(product.variants || {}).map(([name, values]) => ({
        name,
        values,
      }))
  let price = Number(product.price)
  const variants = {}
  for (const { name, values } of groups) {
    if (!values.length) continue
    const selected = values.find(
      (v) =>
        (typeof v === 'string' ? v : v.value) === item.variants?.[name]?.value,
    )
    requireValid(selected)
    variants[name] =
      typeof selected === 'string'
        ? { value: selected, priceModifier: 0 }
        : selected
    price += Number(variants[name].priceModifier || 0)
  }
  const first = product.images?.[0]
  return {
    name: product.name,
    price,
    variants,
    image:
      (typeof first === 'string' ? first : first?.url) || product.image || '',
  }
}
export async function order(body, load) {
  requireValid(
    Array.isArray(body.items) &&
      body.items.length <= 40 &&
      body.items.some((i) => i.productId === 'sign-v1' || i.giftDesign),
  )
  const customer = {}
  for (const key of [
    'name',
    'phone',
    'email',
    'address',
    'city',
    'zip',
    'notes',
  ]) {
    const value = body.customer[key] ?? ''
    requireValid(
      typeof value === 'string' &&
        value.length <= 1000 &&
        (['zip', 'notes'].includes(key) || value.trim()),
    )
    customer[key] = value.trim()
  }
  const items = []
  let subtotal = 0
  for (const item of body.items) {
    const { productId, quantity, design } = item
    requireValid(
      Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 100,
    )
    let line
    if (productId === 'sign-v1') {
      const price = quote(design)
      line = {
        price,
        design,
        name: '3D · ' + design.name,
        variants: {},
        image: '/logo-transparent.png',
      }
    } else line = await catalogItem(item, load)
    if (item.giftDesign !== undefined) {
      requireValid(productId === giftProductId && validateGiftDesign(item.giftDesign, line.variants))
      line.giftDesign = item.giftDesign
    }
    requireValid(line.price === item.price && line.price > 0)
    subtotal += quantity * line.price
    items.push({ ...line, productId, quantity })
  }
  const shipping = subtotal >= 6000 ? 0 : 450
  const total = subtotal + shipping
  requireValid(total === body.total)
  return {
    customer,
    items,
    subtotal,
    shipping,
    total,
    status: 'pending',
    orderNumber: 'ORD-' + Date.now(),
  }
}
