import { ws as extrude, vn as subtract, pn as offset, zt as scale } from './vendor.js'

const point = (x, y) => ({ X: Math.round(x * scale), Y: Math.round(y * scale) })
const turn = (a, b, c) => (b.X - a.X) * (c.Y - a.Y) - (b.Y - a.Y) * (c.X - a.X)

// Lower convex hull avoids undercuts. A round letter gets a curved seat,
// whereas two separate feet rest on the same flat surface.
function seat(tris, bottom, height) {
  const lowest = new Map()
  for (let i = 0; i < tris.length; i += 3) {
    const p = point(tris[i], tris[i + 1] - bottom)
    if (!lowest.has(p.X) || lowest.get(p.X).Y > p.Y) lowest.set(p.X, p)
  }
  const hull = []
  for (const p of [...lowest.values()].sort((a, b) => a.X - b.X)) {
    while (hull.length >= 2 && turn(hull.at(-2), hull.at(-1), p) <= 0) hull.pop()
    hull.push(p)
  }
  const top = Math.max(height * scale, hull[0].Y, hull.at(-1).Y) + scale
  hull.push({ X: hull.at(-1).X, Y: top }, { X: hull[0].X, Y: top })
  // Expand sideways for fit, keeping the lowest point on the 4 mm floor.
  const gap = 0.3
  const pocket = offset([hull], gap)
  for (const path of pocket) for (const p of path) p.Y += Math.round(gap * scale)
  return pocket
}

export function makeStand(tris, shell, depth) {
  const floor = 4
  const rise = Math.max(5, Math.min(10, Math.round(shell.h * 0.055)))
  const height = floor + rise
  const width = Math.ceil(Math.max(shell.w + 10, shell.h * 0.65))
  const length = Math.ceil(Math.max(depth + 16, shell.h * 0.36))
  const side = width / 2
  const profile = [[point(-side, 0), point(side, 0), point(side, height - 2),
    point(side - 2, height), point(2 - side, height), point(-side, height - 2)]]
  const bottom = shell.y0 - floor
  const cradle = subtract(profile, seat(tris, bottom, height))
  const halfSlot = depth / 2 + 0.3
  const mesh = extrude([
    { paths: profile, z0: -length / 2, z1: -halfSlot },
    { paths: cradle, z0: -halfSlot, z1: halfSlot },
    { paths: profile, z0: halfSlot, z1: length / 2 },
  ])
  // Print flat, with the entire underside at Z=0.
  for (let i = 0; i < mesh.length; i += 3) {
    const y = mesh[i + 1]
    mesh[i + 1] = -mesh[i + 2]
    mesh[i + 2] = y
  }
  return {
    tris: mesh,
    box: { x0: -side, x1: side, y0: -length / 2, y1: length / 2,
      w: width, h: length, height, bottom },
  }
}

// Transform assembled parts into printer coordinates with the base on the bed.
// Bake the rotation into the triangles since the 3MF writer only rotates about Z.
export function upright(tris, placement, info) {
  const [x, y, z] = placement.t
  const angle = placement.r * Math.PI / 180
  const c = Math.cos(angle), s = Math.sin(angle)
  const result = new Float32Array(tris.length)
  for (let i = 0; i < tris.length; i += 3) {
    result[i] = x + c * tris[i] - s * tris[i + 1]
    result[i + 1] = info.depth / 2 - z - tris[i + 2]
    result[i + 2] = y - info.stand.bottom + s * tris[i] + c * tris[i + 1]
  }
  return result
}
