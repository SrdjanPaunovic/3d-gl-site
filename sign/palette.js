import { finishes, partColor } from '../functions/model.js'

const samples = [
  ['#1f7a86', 'Teal', 'Tirkizna'],
  ['#479cff', 'Blue', 'Plava'],
  ['#ad79ff', 'Purple', 'Ljubičasta'],
  ['#fa70aa', 'Pink', 'Roze'],
  ['#ff681f', 'Orange', 'Narandžasta'],
  ['#9fe665', 'Green', 'Zelena'],
  ['#f4ecdc', 'Ivory', 'Vanila'],
  ['#1b232b', 'Black', 'Crna'],
]

export function createPalette(onChange) {
  const values = {
    cShell: '#1f7a86', cStand: '#1f7a86', cLattice: '#f4ecdc',
    cOutline: '#1b232b', cName: '#f4ecdc',
  }
  let active = 'shell'
  const tabs = [...document.querySelectorAll('[data-part]')]
  const custom = document.getElementById('custom')
  const buttons = samples.map(([color, en, sr]) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.color = color
    button.style.backgroundColor = color
    button.title = document.documentElement.lang === 'sr' ? sr : en
    button.setAttribute('aria-label', button.title)
    button.onclick = () => choose(color)
    custom.parentElement.before(button)
    return button
  })

  function refresh() {
    if (tabs.find(tab => tab.dataset.part === active).hidden) active = 'shell'
    const color = partColor(values, active)
    for (const tab of tabs) {
      tab.style.setProperty('--sample', partColor(values, tab.dataset.part))
      tab.setAttribute('aria-pressed', String(tab.dataset.part === active))
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.color === color))
    }
    custom.value = color
    custom.parentElement.title = color
    custom.parentElement.classList.toggle('selected', !buttons.some(b => b.dataset.color === color))
  }

  function choose(color) {
    values[finishes[active]] = color
    refresh()
    onChange(active, color)
  }
  custom.oninput = () => choose(custom.value)
  for (const tab of tabs) tab.onclick = () => {
    active = tab.dataset.part
    refresh()
  }
  refresh()
  return {
    values,
    restore(design) {
      for (const [role, key] of Object.entries(finishes)) values[key] = partColor(design, role)
      refresh()
    },
    update(stand) {
      tabs.find(tab => tab.dataset.part === 'stand').hidden = !stand
      refresh()
    },
    translate(sr) {
      buttons.forEach((button, i) => {
        button.title = samples[i][sr ? 2 : 1]
        button.setAttribute('aria-label', button.title)
      })
    },
  }
}
