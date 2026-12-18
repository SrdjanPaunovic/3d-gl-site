import { giftFonts, type GiftFont } from './giftDesign'

const urls = import.meta.glob<string>('../../functions/fonts/*.woff', {
  eager: true, query: '?url', import: 'default'
})
const ranges = {
  latin: 'U+0000-00FF,U+2000-206F,U+20AC',
  'latin-ext': 'U+0100-024F,U+1E00-1EFF',
  cyrillic: 'U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
}
const faces = giftFonts.flatMap(font => Object.entries(ranges).map(([subset, range]) => {
  const prefix = '/' + font.toLowerCase().replace(/ /g, '-') + '-' + subset + '-'
  const path = Object.keys(urls).find(path => path.includes(prefix) && /^\d+-normal.woff$/.test(path.split(prefix)[1]))!
  return { font, url: urls[path], range }
}))

function face(font: string, url: string, range: string) {
  return `@font-face{font-family:"${font}";src:url("${url}") format("woff");unicode-range:${range}}`
}

const style = document.createElement('style')
style.textContent = faces.map(f => face(f.font, f.url, f.range)).join('')
document.head.append(style)

// A downloaded SVG needs its own copies of the selected font subsets.
export async function giftFontCss(font: GiftFont) {
  return (await Promise.all(faces.filter(f => f.font === font).map(async f => {
    const response = await fetch(f.url)
    if (!response.ok) throw new Error('Font unavailable')
    const blob = await response.blob()
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
    return face(font, url, f.range)
  }))).join('')
}
