// Shared by the browser and the quote service. All lengths are millimetres.
import { makeStand, pegStand } from './stand.js'
import {
  La as originalLetters,
  Da as originalScripts,
  S0 as parse,
  ou as label,
  A0 as transform,
  w0 as shell,
  Co as intersect,
  _n as clipper,
  zt as scale,
} from './vendor.js'

function face(label, weight) {
  const id = label.toLowerCase().replaceAll(' ', '-')
  const sources = ['latin', 'latin-ext', 'cyrillic'].map(s => `${id}-${s}-${weight}-normal.woff`)
  return { label, weight, sources, cyr: true }
}

// Each picker stores its own numeric indices in orders. Append to each
// original list independently, including the deduplicated widget list.
const block = [
  face('Nunito', 900), face('Montserrat', 900), face('Roboto Slab', 900),
  face('Exo 2', 900), face('Unbounded', 900), face('Oswald', 700),
]
const decorative = [
  face('Playpen Sans', 800), face('Shantell Sans', 800), face('Balsamiq Sans', 700),
  face('Alegreya', 900),
]
const handwriting = [
  face('Marck Script', 400), face('Caveat', 700), face('Great Vibes', 400),
  face('Bad Script', 400), face('Comforter', 400),
]
const originalHandwriting = originalScripts.filter(f => !originalLetters.some(l => l.label === f.label))
export const writtenFaces = new Set([...handwriting, ...originalHandwriting])
export const letters = [...originalLetters, ...block]
export const scripts = [...originalScripts, ...decorative, ...block, ...handwriting]
export const fonts = [
  ...originalLetters,
  ...originalHandwriting,
  ...block, ...decorative, ...handwriting,
]
export const widgets = {
  weight: ['Weight', '3450 g', 'scale'],
  feet: ['Footprints', '3450 g', 'feet'],
  height: ['Height', '52 cm', 'ruler'],
  date: ['Birth date', '01.01.2026', 'calendar'],
  time: ['Time', '08:30', 'clock'],
  text: ['Text', 'Hello', 'none'],
  balloon: ['Balloon', '', 'balloon', true],
  cloud: ['Cloud', '', 'cloud', true],
  heart: ['Heart', '', 'heart', true],
}
export const finishes = {
  shell: 'cShell',
  stand: 'cStand',
  lattice: 'cLattice',
  plate: 'cOutline',
  text: 'cName',
}
export const colors = Object.values(finishes)

// Version 1 orders made before the stand had its own finish used the shell color.
export function partColor(design, role) {
  return design[finishes[role]] ?? design.cShell
}
export const ranges = {
  letterHeight: [60, 220, 5],
  depth: [8, 40, 1],
  nameSize: [15, 90, 1],
  outline: [0.8, 4, 0.2],
  thick: [0.6, 3, 0.2],
  inset: [0, 6, 0.2],
  cell: [4, 16, 0.5],
  bar: [0.8, 3, 0.1],
  letterFont: [0, letters.length - 1, 1],
  nameFont: [0, scripts.length - 1, 1],
}
const loaded = new Map()
export function font(f) {
  if (!loaded.has(f)) {
    // Browser and worker preload the selected WOFFs. Node 22 reads the same
    // assets synchronously on first use for server-side validation and quotes.
    const files = f.files ?? f.sources.map(name =>
      process.getBuiltinModule('fs').readFileSync(new URL('./fonts/' + name, import.meta.url)))
    const faces = parse(files)
    // The bundled parser cannot shape contextual GSUB format 2. Use the
    // encoded glyph outlines with kerning for the new static fonts only.
    if (f.sources) for (const face of faces) delete face.tables.gsub
    loaded.set(f, faces)
  }
  return loaded.get(f)
}
export class DesignError extends Error {}
function check(ok, message = 'Invalid design') {
  if (!ok) throw new DesignError(message)
}
function number(n, min, max, step) {
  check(
    Number.isFinite(n) &&
      n >= min &&
      n <= max &&
      Math.abs(n / step - Math.round(n / step)) < 1e-6,
  )
}
function text(value, face) {
  check(
    typeof value === 'string' &&
      value.length <= 24 &&
      value.trim() &&
      !/[<>\p{C}]/u.test(value),
    'Enter text for each piece',
  )
  check(
    supports(face, value),
    'Choose a font that supports your text',
  )
}
export function supports(face, value) {
  return [...value].every(c => c === ' ' || font(face).some(f => f.charToGlyphIndex(c) > 0))
}
function position(p) {
  number(p.x, -220, 220, 0.5)
  number(p.y, -220, 220, 0.5)
  number(p.rot, -180, 180, 1)
}
export function validate(d) {
  check([1, 2].includes(d.version) && Array.isArray(d.widgets) && d.widgets.length <= 9)
  check(d.stand === undefined || typeof d.stand === 'boolean')
  for (const [key, limits] of Object.entries(ranges)) number(d[key], ...limits)
  for (const key of colors) {
    if (key === 'cStand' && d.cStand === undefined) continue
    check(typeof d[key] === 'string' && /^#[a-f0-9]{6}$/i.test(d[key]))
  }
  check(
    ['solid', 'lattice'].includes(d.letterType) &&
      ['front', 'middle'].includes(d.latticePos) &&
      ['diamond', 'star', 'circle', 'hex', 'heart'].includes(d.pattern) &&
      typeof d.backPlate === 'boolean' &&
      d.inset <= 2 * d.thick,
  )
  check(typeof d.initial === 'string' && d.initial.length <= 1)
  text(d.name, scripts[d.nameFont])
  const initial = d.initial || d.name.trim()[0].toUpperCase()
  check(
    /^[\p{L}\d]$/u.test(initial),
    'Choose a letter or number for the initial',
  )
  text(initial, letters[d.letterFont])
  position(d.position)
  const ids = new Set()
  for (const w of d.widgets) {
    check(
      typeof w.id === 'string' &&
        /^w\d{1,6}$/.test(w.id) &&
        !ids.has(w.id) &&
        typeof w.kind === 'string' &&
        Object.hasOwn(widgets, w.kind),
    )
    ids.add(w.id)
    number(w.font, 0, fonts.length - 1, 1)
    number(w.size, 6, 40, 1)
    position(w.position)
    if (widgets[w.kind][3])
      check(w.text === '' && w.style === 'shape' && w.icon === w.kind)
    else {
      text(w.text, fonts[w.font])
      check(
        ['shape', 'tag', 'outline'].includes(w.style) &&
          ['none', 'scale', 'feet', 'ruler', 'calendar', 'clock'].includes(
            w.icon,
          ),
      )
    }
  }
  return initial
}

const area = (paths) =>
  Math.abs(paths.reduce((sum, path) => sum + clipper.Clipper.Area(path), 0)) /
  scale ** 2
export function build(d, cache = new Map()) {
  const p = {
    ...d,
    initial: validate(d),
    type: d.letterType,
    wall: 2,
    latticeThickness: 2,
    rim: 2,
    nameBaseT: d.thick,
    nameTopT: d.thick,
    pockets: [],
  }
  const parts = [],
    items = [],
    footprints = []
  function piece(
    id,
    title,
    file,
    face,
    value,
    size,
    style,
    icon,
    outline,
    pos,
  ) {
    const key = JSON.stringify([
      face.label,
      value,
      size,
      style,
      icon,
      outline,
      d.thick,
    ])
    if (cache.get(id)?.key !== key)
      cache.set(id, {
        key,
        body: label(font(face), value, size, {
          style,
          icon,
          outline,
          baseT: d.thick,
          topT: d.thick,
        }),
      })
    const body = cache.get(id).body
    check(body?.base.length, 'Change the text or font')
    const footprint = transform(body.outline, pos.x, pos.y, pos.rot, 0.25)
    footprints.push(footprint)
    if (d.inset) p.pockets.push(...footprint)
    items.push({ id, box: body.box })
    parts.push({
      key: id + 'Base',
      role: 'plate',
      name: title + ' plate',
      file: file + '-plate',
      tris: body.base,
      item: id,
    })
    if (body.top.length)
      parts.push({
        key: id + 'Top',
        role: 'text',
        name: title + ' text',
        file: file + '-text',
        tris: body.top,
        item: id,
      })
  }
  piece(
    'name',
    'Name',
    'name',
    scripts[d.nameFont],
    d.name,
    d.nameSize,
    'outline',
    undefined,
    d.outline,
    d.position,
  )
  d.widgets.forEach((w, i) =>
    piece(
      w.id,
      widgets[w.kind][0] + ' ' + (i + 1),
      'widget' + (i + 1) + '-' + w.kind,
      fonts[w.font],
      w.text,
      w.size,
      w.style,
      w.icon,
      Math.min(d.outline, Math.max(0.8, w.size * 0.12)),
      w.position,
    ),
  )
  // Surface-mounted pieces leave the shell unchanged across name and widget edits.
  const usePins = d.version === 2 && !!d.stand
  const key = JSON.stringify([
    p.initial,
    usePins,
    p.letterFont,
    p.type,
    p.letterHeight,
    p.depth,
    p.backPlate,
    p.cell,
    p.bar,
    p.pattern,
    p.latticePos,
    p.inset,
    p.pockets,
  ])
  if (cache.get('base')?.key !== key) {
    let stand
    const attach = layers => {
      const joint = pegStand(layers, p)
      check(joint, 'Change the font or size, or turn off the stand')
      stand = joint.stand
      return joint.shell
    }
    const body = shell(p, font(letters[d.letterFont]), null, usePins ? attach : undefined)
    cache.set('base', { key, body, stand })
  }
  const { info: baseInfo, parts: base } = cache.get('base').body
  const info = { ...baseInfo }
  check(
    base.shell?.length && (p.type === 'solid' || base.lattice?.length),
    'Choose a different letter or size',
  )
  if (base.lattice?.length)
    parts.unshift({
      key: 'lattice',
      role: 'lattice',
      name: 'Lattice insert',
      file: 'lattice-insert',
      tris: base.lattice,
    })
  parts.unshift({
    key: 'shell',
    role: 'shell',
    name: 'Letter shell',
    file: 'letter-shell',
    tris: base.shell,
  })
  info.name = items[0].box
  info.inset ||= 0
  if (d.stand) {
    const stand = cache.get('base').stand ?? makeStand(base.shell, info.shell, d.depth)
    info.stand = stand.box
    parts.push({ key: 'stand', role: 'stand', name: 'Display stand', file: 'stand', tris: stand.tris })
  }
  // Keep rendering invalid placements so the customer can drag them back.
  let issue = ''
  if (
    [info.shell, ...(info.stand ? [info.stand] : []), ...items.map((i) => i.box)].some(
      (b) => Math.max(b.w, b.h) > 250,
    )
  )
    issue = 'Reduce the size to fit the print bed'
  else if (info.stand && footprints.some(paths => paths.some(path =>
    path.some(p => p.Y / scale < info.stand.bottom + info.stand.height)
  ))) issue = 'Move the name and widgets above the stand'
  else if (footprints.some((f) => area(intersect(f, info.support)) < 2))
    issue = 'Move each piece onto the letter'
  else if (
    footprints.some((f, i) =>
      footprints.slice(0, i).some((other) => area(intersect(f, other)) > 0.01),
    )
  )
    issue = 'Move overlapping pieces apart'
  return { p, parts, info, items, issue }
}
