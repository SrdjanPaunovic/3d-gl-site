import type { SelectedVariants } from '../src/types'
import type { GiftDesign } from '../src/utils/giftDesign'

export const giftProductId: string
export const giftFonts: readonly ['Playpen Sans', 'Alegreya', 'Nunito', 'Shantell Sans', 'Oswald']
export const giftKinds: readonly ['house', 'heart', 'star', 'flower', 'gift', 'sparkle', 'flourish']
export function validateGiftDesign(value: unknown, variants?: SelectedVariants): value is GiftDesign
