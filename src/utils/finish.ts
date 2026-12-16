import type { SelectedVariants } from '@/types'

const colors: Record<string, string> = {
  Crna: 'black', Bela: 'white', 'Bež': 'beige', Braon: 'brown', 'Sivo-Žuta': 'taupe',
  'Tamno Zelena': 'green', 'Svetlo Zelena': 'lime', Roze: 'pink', Plava: 'blue',
  Zlatna: 'gold', Vanila: 'vanilla', Zelena: 'forest', White: 'white', Red: 'red',
  'Dark Brown': 'brown'
}

// Native finishes already have a matching source photo.
const originals: Record<string, string> = {
  'stand-green': '/studio/stand-green',
  'book-and-mug-black': '/in-use/book-and-mug',
  'page-holder-black': '/in-use/page-holder',
  'book-rest-black': '/in-use/book-rest',
  'card-brown': '/studio/card',
  'gift-brown': '/in-use/gift',
  'dispenser-black-beige': '/studio/dispenser-black',
  'dispenser-green-beige': '/studio/dispenser-green',
  'tissue-green-beige': '/in-use/tissue',
  'honeycomb-beige': '/in-use/honeycomb',
  'ribbed-black': '/in-use/ribbed',
  'geometric-black': '/in-use/geometric'
}

export function finishPhoto(src: string, options: SelectedVariants) {
  const match = src.match(/^\/(?:studio|in-use)\/(.+?)(-small)?\.webp$/)
  if (!match) return src
  const view = match[1].replace(/-green$|-beige$/, '')
  const suffix = match[2] ? '-small.webp' : '.webp'
  const color = (key: string) => colors[options[key]?.value]
  let id: string
  if (['dispenser', 'tissue', 'tissues'].includes(view)) {
    const body = color('Boja')
    const lid = color('Boja poklopca')
    if (!body || !lid) return src
    id = [view, body, lid].join('-')
  } else if (view === 'card' || view === 'gift') {
    const card = color('Boja kartice')
    if (!card) return src
    id = view + '-' + card
  } else if (view.startsWith('lamp-') || ['ribbed', 'geometric', 'honeycomb'].includes(view)) {
    const base = color('Boja postolja')
    if (!base) return src
    if (view.startsWith('lamp-') && (base === 'forest' || base === 'beige')) {
      return '/studio/' + view + (base === 'forest' ? '-green' : '-beige') + suffix
    }
    id = view + '-' + base
  } else if (['stand', 'book-and-mug', 'page-holder', 'book-rest'].includes(view)) {
    const stand = color('Boja')
    if (!stand) return src
    id = view + '-' + stand
  } else return src
  return (originals[id] ?? '/finishes/' + id) + suffix
}
