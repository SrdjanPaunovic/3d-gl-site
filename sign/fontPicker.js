import { font, supports, writtenFaces } from '../functions/model.js'
import { textContours, contourBounds } from '../functions/vendor.js'
import { loadFace } from './fontFiles.js'
import { translate } from './language.js'

// Use the actual print contours, including the same per-character fallback
// between Latin, extended Latin and Cyrillic files as the model builder.
function preview(face, text) {
  const paths = textContours(font(face), text)
  if (!paths.length) return document.createTextNode(face.label)
  const box = contourBounds(paths)
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', [box.x0, -box.y1, box.w, box.h].join(' '))
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', paths.map(points => 'M' + points.map(([x,y]) =>
    Math.round(x) + ',' + Math.round(-y)).join('L') + 'Z').join(''))
  svg.append(path)
  return svg
}

function openPicker(select, faces, title, sample) {
  const dialog = document.createElement('dialog')
  dialog.className = 'font-dialog'
  dialog.setAttribute('aria-labelledby', 'font-title')
  dialog.innerHTML = '<header><strong id="font-title"></strong><button type="button">×</button></header><div class="font-list"></div>'
  dialog.querySelector('strong').textContent = translate(title)
  const close = dialog.querySelector('button')
  close.setAttribute('aria-label', translate('Close'))
  close.onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  const list = dialog.querySelector('.font-list')
  const selected = +select.value
  const choices = faces.map((face, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.disabled = true
    button.setAttribute('aria-pressed', String(index === selected))
    const label = document.createElement('span')
    label.textContent = face.label
    if (face.cyr) {
      const badge = document.createElement('b')
      badge.textContent = 'Ћ'
      badge.title = translate('Cyrillic')
      badge.setAttribute('aria-label', badge.title)
      label.append(badge)
    }
    button.append(label)
    button.onclick = () => {
      select.value = String(index)
      select.dispatchEvent(new Event('input', { bubbles: true }))
      dialog.close()
    }
    return button
  })
  // Group the previews without changing the numeric values stored in orders.
  if (faces.some(face => writtenFaces.has(face))) {
    for (const [title, group] of [
      ['Handwriting', [...writtenFaces]],
      ['Other fonts', faces.filter(face => !writtenFaces.has(face))],
    ]) {
      const heading = document.createElement('strong')
      heading.textContent = translate(title)
      list.append(heading)
      for (const face of group) {
        const index = faces.indexOf(face)
        if (index >= 0) list.append(choices[index])
      }
    }
  } else list.append(...choices)
  dialog.showModal()
  choices[selected].scrollIntoView({ block: 'nearest' })
  faces.forEach(async (face, index) => {
    const button = choices[index]
    const note = document.createElement('small')
    try {
      await loadFace(face)
      if (!dialog.open) return
      const valid = supports(face, sample)
      button.prepend(preview(face, valid ? sample : 'Aa'))
      button.disabled = !valid
      if (valid) return
      note.textContent = translate('Missing characters')
    } catch {
      note.textContent = translate('Font unavailable')
    }
    button.append(note)
  })
}

const refresh = new WeakMap()
export function refreshPickers() {
  document.querySelectorAll('.font-button').forEach(button => refresh.get(button)())
}

export function setupPicker(select, faces, title, sample) {
  faces.forEach((face, index) => select.add(new Option(face.label, index)))
  select.hidden = true
  const button = document.createElement('button')
  button.id = select.id + '-button'
  button.type = 'button'
  button.className = 'font-button'
  button.setAttribute('aria-haspopup', 'dialog')
  select.labels[0].htmlFor = button.id
  select.after(button)
  button.onclick = () => openPicker(select, faces, title, sample())
  let last
  function update() {
    const text = sample()
    const face = faces[+select.value]
    button.setAttribute('aria-label', translate(title) + ' · ' + face.label)
    const key = select.value + ':' + text
    if (last === key) return
    last = key
    const label = document.createElement('span')
    label.textContent = face.label
    button.replaceChildren(label)
    if (face.files && supports(face, text)) button.prepend(preview(face, text))
  }
  refresh.set(button, update)
  select.addEventListener('input', update)
}
