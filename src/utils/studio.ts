import type { OrderItem, Product, ProductImage, SelectedVariants } from '@/types'

function photo(name: string, options: Record<string, string>): ProductImage {
  return {
    url: `/studio/${name}.webp`,
    linkedVariants: Object.entries(options).map(([type, value]) => ({ type, value }))
  }
}

// Storefront only. If the source gallery changes, honor the new admin photos.
interface Gallery {
  sources: string[]
  images: ProductImage[]
  examples: string[]
}

const galleries: Record<string, Gallery> = {
  LXDG0qCY5wOjgujupoOO: {
    sources: [
      '1766338297032_20250816_213718.jpg',
      '1766338298577_20250816_213817.jpg',
      '1766338300045_20250816_214018.jpg',
      '1766338301549_20250816_214026.jpg',
      '1766338303042_20250816_214221.jpg',
      '1766338304560_20250816_214233.jpg',
      '1766338306051_20250816_214325.jpg',
      '1766338307497_20250816_214358.jpg',
      '1766338308961_20250816_214451.jpg',
      '1766338310401_20250816_214537.jpg',
      '1766338311740_20250816_214541.jpg',
      '1766338313133_20250816_213807.jpg',
      '1766338314490_20250816_214243.jpg',
      '1766338315891_20250816_214612.jpg'
    ],
    examples: ['tissue', 'tissues'],
    images: [photo('dispenser-green', { Boja: 'Crna', 'Boja poklopca': 'Bež' })]
  },
  VJ33nWAoDnTrQsJaO9zk: {
    sources: [
      '1766335003401_20250625_195709.jpg',
      '1766335008937_20250625_195647.jpg',
      '1766335000433_20250809_213110.jpg',
      '1766335001959_20250625_195630.jpg',
      '1766335004827_20250625_195807.jpg',
      '1766335006246_20250809_213143.jpg',
      '1766335011566_20250625_215138.jpg',
      '1766335010288_20250625_195929.jpg',
      '1766335012687_20250809_213125.jpg',
      '1766335007534_20250902_155242.jpg',
      '1766335013875_20250902_151644.jpg',
      '1766335364217_20250723_082311.jpg',
      '1766335365247_20251218_154702.jpg',
      '1766335366452_20251219_091035.jpg'
    ],
    examples: ['book-and-mug', 'page-holder', 'book-rest'],
    images: [photo('stand-green', { Boja: 'Crna' })]
  },
  Xu50MBoJMg25UAptwyHq: {
    sources: [
      '1766330831353_20250515_201240.jpg',
      '1766330829044_20250515_195311.jpg',
      '1766330830143_20250515_195449.jpg',
      '1766330833900_20250515_195257.jpg',
      '1766330835351_20250515_195326.jpg',
      '1766330836734_20250515_195503.jpg',
      '1766330838631_20250515_195519.jpg',
      '1766330840523_20250515_201321.jpg'
    ],
    examples: ['honeycomb', 'ribbed', 'geometric'],
    images: [
      photo('lamp-honeycomb-beige', { Šablon: 'Saće' }),
      photo('lamp-ribbed-beige', { Šablon: 'Rebarca' }),
      photo('lamp-geometric-beige', { Šablon: 'Heksagon' })
    ]
  },
  iuRLilffNelnY4Gq9nWW: {
    sources: [
      '1765556236090_1000038185-1.jpg'
    ],
    examples: ['gift'],
    images: [photo('card', { 'Boja kartice': 'Dark Brown', 'Boja teksta': 'Krem' })]
  }
}

function sourceFile(url: string) {
  return url.split('?')[0].split(/%2F|\//i).pop()
}

export function storefrontProduct(product: Product): Product {
  const gallery = galleries[product.id]
  if (!gallery || product.images?.length !== gallery.sources.length) return product
  const originals = product.images.map(img => sourceFile(typeof img === 'string' ? img : img.url))
  if (!gallery.sources.every(name => originals.includes(name))) return product
  return { ...product, images: gallery.images, image: gallery.images[0].url }
}

export function usagePhotos(product: Product, selectedIndex: number) {
  const { examples, images } = galleries[product.id]
  // Each lamp pattern has its own matching example.
  const views = images.length > 1 ? [examples[selectedIndex] ?? examples[0]] : examples
  return views.map(name => '/in-use/' + name + '.webp')
}

export function thumbnail(url: string) {
  return url.startsWith('/studio/') || url.startsWith('/in-use/') ? url.replace('.webp', '-small.webp') : url
}

export function studioIndex(images: ProductImage[], selected: SelectedVariants) {
  const index = images.findIndex(image => {
    const link = image.linkedVariants?.[0]
    return link && selected[link.type]?.value === link.value
  })
  return Math.max(0, index)
}

export function cartPreview(item: OrderItem) {
  const gallery = galleries[item.productId]
  if (gallery && item.image && gallery.sources.includes(sourceFile(item.image) || '')) {
    return thumbnail(gallery.images[studioIndex(gallery.images, item.variants)].url)
  }
  return item.image || '/mark.svg'
}
