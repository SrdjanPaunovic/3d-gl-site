import { ws as extrude, vn as subtract, pn as offset, zt as scale,
  Co as intersect, ht as union, rs as bounds, _n as clipper } from './vendor.js'

const point = (x, y) => ({ X: Math.round(x * scale), Y: Math.round(y * scale) })
const turn = (a, b, c) => (b.X - a.X) * (c.Y - a.Y) - (b.Y - a.Y) * (c.X - a.X)

const rect = (x0, y0, x1, y1) =>
  [point(x0, y0), point(x1, y0), point(x1, y1), point(x0, y1)]

// Find continuous strips of material at the feet, excluding diagonal edges
// and counters that would expose a socket through the side of the letter.
function feet(outline, box) {
  const band = rect(box.x0, box.y0 + 0.8, box.x1, box.y0 + 6.4)
  const gaps = subtract([band], outline).map(path => bounds([path]))
  gaps.sort((a, b) => a.x0 - b.x0)
  let left = box.x0
  const spans = []
  for (const gap of [...gaps, { x0: box.x1, x1: box.x1 }]) {
    const width = gap.x0 - left
    if (width >= 5) spans.push({ x: (left + gap.x0) / 2, half: Math.min(5, width / 2 - 1.4) })
    left = Math.max(left, gap.x1)
  }
  return spans.sort((a, b) => b.half - a.half).slice(0, 2)
}

export function pegStand(layers, p) {
  const floor = 4, rise = 5, gap = 0.2
  const outline = layers[0].paths.filter(path => clipper.Clipper.Area(path) > 0)
  const box = bounds(outline)
  const pins = feet(outline, box)
  // Keep the socket behind the insert and the pockets for the name.
  const limit = p.type === 'solid' ? layers[0].z1 :
    p.latticePos === 'middle' ? (p.depth - p.latticeThickness) / 2 : p.depth - p.latticeThickness
  if (!pins.length || limit < 3) return null
  const wall = Math.min(1.2, (limit - 1.8) / 2)
  const start = wall, end = Math.min(limit - wall, start + 6.4)
  const y = box.y0
  const holes = pins.map(({ x, half }) => rect(x-half-gap, y-1, x+half+gap, y+rise+0.4))
  const collars = pins.map(({ x, half }) => rect(x-half-1.4, y-1, x+half+1.4, y+rise+1.6))
  const support = intersect(collars, outline)
  const shellLayers = []
  for (const { paths, z0, z1 } of layers) {
    const cuts = [z0, ...[start, end, end+wall].filter(z => z > z0 && z < z1), z1]
    for (let i = 1; i < cuts.length; i++) {
      const z = cuts[i-1]
      let section = z < end+wall && p.type !== 'solid' ? union(paths, support) : paths
      if (z >= start && z < end) section = subtract(section, holes)
      shellLayers.push({ paths: section, z0: z, z1: cuts[i] })
    }
  }
  const w = Math.ceil(Math.max(box.w + 10, box.h * 0.65))
  const h = Math.ceil(Math.max(p.depth + 16, box.h * 0.36))
  const plate = offset([rect(3-w/2, 3-h/2, w/2-3, h/2-3)], 3)
  // The base prints upright. Reverse shell Z into print Y. A narrower
  // lead-in on the last 0.6 mm helps both pins enter together.
  const pegs = inset => pins.map(({ x, half }) =>
    rect(x-half+inset, p.depth/2-end+gap+inset, x+half-inset, p.depth/2-start-gap-inset))
  const tris = extrude([
    { paths: plate, z0: 0, z1: floor },
    { paths: pegs(0), z0: floor, z1: floor+rise-0.6 },
    { paths: pegs(0.3), z0: floor+rise-0.6, z1: floor+rise },
  ])
  return {
    shell: extrude(shellLayers),
    stand: { tris, box: { x0: -w/2, x1: w/2, y0: -h/2, y1: h/2,
      w, h, height: floor, bottom: y-floor, pins: pins.length } },
  }
}

// Version 1 orders. Lower convex hull avoids undercuts. A round letter gets a curved seat,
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
