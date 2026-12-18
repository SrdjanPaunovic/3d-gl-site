import type { GiftDesign } from './giftDesign'

const context = document.createElement('canvas').getContext('2d')!
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

// Measure at a fixed em size so slider changes and admin exports use the same metrics.
function measure(design: GiftDesign) {
  context.font = `100px "${design.font}"`
  const lines = design.text.split('\n').map(line => {
    const text = line.trim()
    const m = context.measureText(text)
    return {
      text, left: m.actualBoundingBoxLeft,
      width: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      ascent: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent
    }
  })
  const width = Math.max(1, ...lines.map(l => l.width))
  const top = lines[0].ascent
  const leading = Math.max(106, ...lines.slice(1).map((l, i) => lines[i].descent + l.ascent + 5))
  const height = Math.max(1, top + (lines.length - 1) * leading + lines[lines.length - 1].descent)
  const align = { left: 0, center: .5, right: 1 }[design.align]
  return {
    width, height,
    lines: lines.map((l, i) => ({
      text: l.text,
      x: l.left - width / 2 + (width - l.width) * align,
      y: top - height / 2 + i * leading
    }))
  }
}

export function giftLayout(design: GiftDesign) {
  const measured = measure(design)
  return [design, ...design.decorations].map((item, index) => {
    const kind = 'kind' in item ? item.kind : null
    const width = kind ? 100 : measured.width
    const height = kind ? (kind === 'flourish' ? 16 : 100) : measured.height
    const radians = item.rotation * Math.PI / 180
    const cos = Math.abs(Math.cos(radians))
    const sin = Math.abs(Math.sin(radians))
    const rotatedWidth = width * cos + height * sin
    const rotatedHeight = width * sin + height * cos
    const scale = Math.min(item.size / 100, 468 / rotatedWidth, 191 / rotatedHeight)
    const halfWidth = rotatedWidth * scale / 2
    const halfHeight = rotatedHeight * scale / 2
    const position = (x: number, y: number) => ({
      x: clamp(x, 8 + halfWidth, 476 - halfWidth),
      y: clamp(y, 8 + halfHeight, 199 - halfHeight)
    })
    return {
      id: index - 1, kind, lines: measured.lines, rotation: item.rotation, scale,
      halfWidth, halfHeight,
      width: width * scale, height: height * scale,
      position, ...position(item.x, item.y)
    }
  })
}

// A conservative hint only. Rotated artwork and hollow shapes may intentionally overlap.
export function textOverlap([text, ...motifs]: ReturnType<typeof giftLayout>) {
  return motifs.some(m =>
    Math.abs(text.x - m.x) < text.halfWidth + m.halfWidth &&
    Math.abs(text.y - m.y) < text.halfHeight + m.halfHeight
  )
}
