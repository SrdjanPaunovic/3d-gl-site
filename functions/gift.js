export const giftProductId = 'iuRLilffNelnY4Gq9nWW'
export const giftFonts = [
  'Marck Script', 'Caveat', 'Great Vibes', 'Bad Script', 'Comforter', 'Pacifico', 'Lobster',
  'Playpen Sans', 'Shantell Sans', 'Alegreya', 'Nunito', 'Oswald',
]
export const giftKinds = ['house', 'heart', 'star', 'flower', 'gift', 'sparkle', 'flourish']

function between(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max
}

function positioned(value) {
  return value != null && between(value.x, 8, 476) && between(value.y, 8, 199)
}

function color(value, variant) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) &&
    (!variant?.colorHex || value.toLowerCase() === variant.colorHex.toLowerCase())
}

// Shared by the storefront and checkout. Accept only the fields rendered by the editor.
export function validateGiftDesign(value, variants) {
  return positioned(value) && Object.keys(value).length === 10 &&
    typeof value.text === 'string' && value.text.trim().length > 0 &&
    value.text.length <= 80 && value.text.split('\n').length <= 3 &&
    !/[\x00-\x09\x0b-\x1f]/.test(value.text) &&
    giftFonts.includes(value.font) && ['left', 'center', 'right'].includes(value.align) &&
    between(value.size, 20, 96) && between(value.rotation, -30, 30) &&
    color(value.background, variants?.['Boja kartice']) &&
    color(value.ink, variants?.['Boja teksta']) &&
    value.background.toLowerCase() !== value.ink.toLowerCase() &&
    Array.isArray(value.decorations) && value.decorations.length <= 8 &&
    value.decorations.every(d => positioned(d) && Object.keys(d).length === 5 &&
      giftKinds.includes(d.kind) && between(d.size, 14, 120) && between(d.rotation, -180, 180))
}
