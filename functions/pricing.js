import { build, DesignError } from './model.js'

// Estimate solid PLA from the signed volume of each closed mesh in mm³.
// Calibrate against slicer weights for the production infill profile.
export function volume(tris) {
  let sum = 0
  for (let i = 0; i < tris.length; i += 9) {
    const ax = tris[i],
      ay = tris[i + 1],
      az = tris[i + 2]
    const bx = tris[i + 3],
      by = tris[i + 4],
      bz = tris[i + 5]
    const cx = tris[i + 6],
      cy = tris[i + 7],
      cz = tris[i + 8]
    sum +=
      ax * (by * cz - bz * cy) +
      ay * (bz * cx - bx * cz) +
      az * (bx * cy - by * cx)
  }
  return Math.abs(sum) / 6
}
export const roundPrice = (amount) => Math.ceil(amount / 100) * 100
const cache = new Map()
export function quote(design) {
  if (JSON.stringify(design).length > 6000) throw new DesignError()
  // Only reuse the most recent letter without pockets. Never retain customer text.
  if (design.inset) cache.clear()
  const partsCache = new Map()
  if (cache.has('base')) partsCache.set('base', cache.get('base'))
  const { parts, issue } = build(design, partsCache)
  if (!design.inset) cache.set('base', partsCache.get('base'))
  if (issue) throw new DesignError(issue)
  const grams =
    (parts.reduce((total, p) => total + volume(p.tris), 0) * 1.24) / 1000
  const rate = Number(process.env.SIGN_RSD_PER_GRAM ?? 6.5)
  if (!Number.isFinite(grams * rate) || grams * rate <= 0)
    throw new DesignError()
  return roundPrice(grams * rate)
}
