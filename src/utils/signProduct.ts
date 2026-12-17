import type { Product, SignDesign } from '@/types'
import { signQuote } from './signQuote'
import example from '@/signExample.json'

// Share the example quote between the home page and shop. The editor
// always requests a fresh quote for the customer's actual design.
let samplePrice: Promise<number> | undefined
export function examplePrice() {
  return samplePrice ??= signQuote(example as SignDesign).catch(() => {
    samplePrice = undefined
    return 0
  })
}

export const signColors = [
  { slug: 'teal', hex: '#1f7a86', sr: 'Tirkizna', en: 'Teal' },
  { slug: 'pink', hex: '#fa70aa', sr: 'Roze', en: 'Pink' },
  { slug: 'purple', hex: '#ad79ff', sr: 'Ljubičasta', en: 'Purple' },
  { slug: 'blue', hex: '#479cff', sr: 'Plava', en: 'Blue' }
]

export function signProduct(sr: boolean, price: number): Product {
  const lang = sr ? 'sr' : 'en'
  const type = sr ? 'Boja slova' : 'Letter color'
  return {
    id: 'sign-v1',
    name: sr ? '3D slovo sa imenom' : '3D letter with name',
    description: sr ? 'Prilagodi veličinu i dodaj ukrase u 3D prikazu.' : 'Adjust the size and add decorations in 3D.',
    price,
    image: '/letter-teal.webp',
    images: signColors.map(color => ({
      url: `/letter-${color.slug}.webp`,
      linkedVariants: [{ type, value: color[lang] }]
    })),
    variants: [{
      name: type, isColor: true,
      values: signColors.map(color => ({ value: color[lang], colorHex: color.hex, priceModifier: 0 }))
    }]
  }
}
