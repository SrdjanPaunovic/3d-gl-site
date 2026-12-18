import type { SelectedVariants } from '../src/types'
import type { GiftDesign } from '../src/utils/giftDesign'

export const giftProductId: string
export const giftFonts: readonly [
  'Marck Script', 'Caveat', 'Great Vibes', 'Bad Script', 'Comforter', 'Pacifico', 'Lobster',
  'Playpen Sans', 'Shantell Sans', 'Alegreya', 'Nunito', 'Oswald',
]
export const giftKinds: readonly ['house', 'heart', 'star', 'flower', 'gift', 'sparkle', 'flourish']
export function validateGiftDesign(value: unknown, variants?: SelectedVariants): value is GiftDesign
