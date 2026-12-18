export const origin = 'https://3dgadgetslab.com'
const brand = '3D Gadgets Lab'
const pages = {
  '/': {
    sr: ['3D štampa u Novom Sadu', 'Otkrijte 3D štampane poklone i dodatke za dom i kancelariju. Izaberite boju ili osmislite 3D ime po želji. Dostava širom Srbije.'],
    en: ['3D printing in Novi Sad', 'Discover 3D printed gifts and accessories for your home and office. Choose a color or design a custom name sign. Delivery across Serbia.']
  },
  '/shop': {
    sr: ['Prodavnica 3D štampanih poklona i dodataka', 'Pregledajte 3D štampane proizvode, uporedite cene i izaberite boju. Besplatna dostava za porudžbine od 6.000 RSD.'],
    en: ['Shop 3D printed gifts and accessories', 'Explore 3D printed products, compare prices and choose a color. Free delivery for orders of RSD 6,000 or more.']
  },
  '/gift-card': {
    sr: ['Personalizovana čestitka za novac', 'Napišite poruku, odaberite font, boju i ukrase za 3D štampanu čestitku sa držačem za novčanicu.'],
    en: ['Custom money gift card', 'Design a 3D printed card with a banknote holder. Choose your message, font, color and decorations.']
  },
  '/sign': {
    sr: ['Personalizovano 3D ime po želji', 'Unesite ime, odaberite boje, veličinu i ukrase i pogledajte cenu pre poručivanja. Kreirajte jedinstven 3D natpis sa postoljem ili bez njega.'],
    en: ['Design a custom 3D name sign', 'Enter a name, choose colors, size and decorations, and preview your price before ordering a personalized 3D sign with or without a stand.']
  }
}
export const publicPaths = Object.keys(pages)

// Only use trusted copy here. Query strings, sign text and order IDs stay out of the HTML.
export function pageMarkup(path: string, language = 'sr') {
  const page = publicPaths.includes(path) ? pages[path as keyof typeof pages] : undefined
  if (!page) return { head: `<title data-seo>${brand}</title><meta data-seo name="robots" content="noindex, nofollow">`, body: '' }

  const en = language === 'en'
  const [heading, description] = page[en ? 'en' : 'sr']
  const title = heading + ' | ' + brand
  const url = origin + path
  const image = origin + '/logo.png'
  const schema = {
    '@context': 'https://schema.org',
    '@type': path === '/shop' ? 'CollectionPage' : 'WebPage',
    url, name: title, description, inLanguage: en ? 'en' : 'sr-Latn',
    isPartOf: { '@type': 'WebSite', url: origin + '/', name: brand },
    publisher: {
      '@type': 'Organization', name: brand, url: origin + '/', logo: image,
      sameAs: ['https://instagram.com/3d_gadgets_lab_ns', 'https://facebook.com/3dgadgetslab']
    }
  }
  const head = `<title data-seo>${title}</title>
  <meta data-seo name="description" content="${description}">
  <link data-seo rel="canonical" href="${url}">
  <meta data-seo property="og:type" content="website">
  <meta data-seo property="og:site_name" content="${brand}">
  <meta data-seo property="og:locale" content="${en ? 'en_US' : 'sr_RS'}">
  <meta data-seo property="og:title" content="${title}">
  <meta data-seo property="og:description" content="${description}">
  <meta data-seo property="og:url" content="${url}">
  <meta data-seo property="og:image" content="${image}">
  <meta data-seo property="og:image:alt" content="${brand}">
  <meta data-seo name="twitter:card" content="summary">
  <script data-seo type="application/ld+json">${JSON.stringify(schema)}</script>`
  const body = `<main><h1>${heading}</h1><p>${description}</p>
    <nav><a href="/">3D Gadgets Lab</a> · <a href="/shop">Prodavnica</a> · <a href="/sign">Napravi 3D ime</a></nav></main>`
  return { head, body }
}
