import { letters, scripts, fonts } from '../functions/model.js'

// Vite emits hashed URLs only. The default sign needs no additional requests.
const urls = import.meta.glob('../functions/fonts/*.woff', {
  eager: true, query: '?url', import: 'default',
})
const pending = new Map()
export function loadFace(face) {
  if (!face || face.files) return
  if (!pending.has(face)) {
    const files = face.sources.map(async name => {
      const response = await fetch(urls['../functions/fonts/' + name])
      if (!response.ok) throw new Error('Font unavailable')
      return new Uint8Array(await response.arrayBuffer())
    })
    pending.set(face, Promise.all(files)
      .then(data => { face.files = data })
      .finally(() => pending.delete(face)))
  }
  return pending.get(face)
}

export function loadDesignFonts(d) {
  return Promise.all([
    loadFace(letters[d.letterFont]), loadFace(scripts[d.nameFont]),
    ...d.widgets.map(w => loadFace(fonts[w.font])),
  ])
}
