import { giftFonts, giftKinds } from '../../functions/gift.js'
export { giftFonts, giftKinds, giftProductId, validateGiftDesign } from '../../functions/gift.js'

export type GiftFont = typeof giftFonts[number]
export type GiftKind = typeof giftKinds[number]

// The original catalog used near-black and orange for dark brown and cream.
// Use the studio photo's median shades for display only. Checkout checks the
// original hex values, including for designs already saved in customers' carts.
export function giftDisplayColor(hex: string) {
  switch (hex.toLowerCase()) {
    case '#0e0a09': return '#402a22'
    case '#dd955a': return '#e7d6b7'
    default: return hex
  }
}

interface Placement {
  x: number
  y: number
  size: number
  rotation: number
}
export interface GiftDecoration extends Placement {
  kind: GiftKind
}
export interface GiftDesign extends Placement {
  text: string
  font: GiftFont
  align: 'left' | 'center' | 'right'
  background: string
  ink: string
  decorations: GiftDecoration[]
}

export const occasions = [
  { sr: 'Useljenje', en: 'New home', text: 'Срећно\nусељење', english: 'Happy\nnew home!', kind: 'house' },
  { sr: 'Rođendan', en: 'Birthday', text: 'Srećan\nrođendan!', english: 'Happy\nbirthday!', kind: 'gift' },
  { sr: 'Venčanje', en: 'Wedding', text: 'Za srećan\npočetak', english: 'Just\nmarried!', kind: 'heart' },
  { sr: 'Po želji', en: 'Custom', text: 'Za tebe', english: 'For you', kind: null }
] as const

export function template(index: number, sr: boolean): GiftDesign {
  const option = occasions[index]
  return {
    text: sr ? option.text : option.english, font: index === 2 ? 'Alegreya' : 'Playpen Sans',
    size: index === 1 || !sr ? 55 : 62, x: option.kind ? 185 : 242,
    y: option.kind ? 85 : 103, rotation: 0, align: 'center',
    background: '#0e0a09', ink: '#dd955a',
    decorations: option.kind ? [
      { kind: option.kind, x: 392, y: 103, size: 98, rotation: 0 },
      { kind: 'sparkle', x: 362, y: 26, size: 32, rotation: 0 },
      { kind: 'sparkle', x: 101, y: 175, size: 28, rotation: 0 },
      { kind: 'flourish', x: 213, y: 177, size: 120, rotation: 0 }
    ] : []
  }
}

// Prefer open spots around the lettering as new ornaments are added.
export function addDecoration(design: GiftDesign, kind: GiftKind): GiftDesign {
  if (design.decorations.length >= 8) return design
  const size = kind === 'flourish' ? 80 : 42
  const spots = [[36, 38], [445, 174], [36, 170], [446, 38], [325, 171], [38, 103], [394, 95], [242, 170]]
  const space = ([x, y]: number[]) => Math.min(
    Math.hypot(x - design.x, y - design.y) - 110,
    ...design.decorations.map(d => Math.hypot(x - d.x, y - d.y) - d.size / 2)
  )
  const [x, y] = spots.sort((a, b) => space(b) - space(a))[0]
  return { ...design, decorations: [...design.decorations, { kind, x, y, size, rotation: 0 }] }
}
