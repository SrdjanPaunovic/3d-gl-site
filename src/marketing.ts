import { ref } from 'vue'

const pixelId = import.meta.env.VITE_META_PIXEL_ID?.trim()
export const configured = /^\d+$/.test(pixelId ?? '')
const key = '3dgadgets_meta_consent'
export const consent = ref(localStorage.getItem(key))
const storefront = ['/', '/shop', '/sign', '/cart', '/checkout']
let currentPage = ''

type Pixel = {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: Pixel
  loaded: boolean
  disablePushState: boolean
  version: string
}
const browser = window as Window & { fbq?: Pixel; _fbq?: Pixel }

function loadPixel() {
  if (browser.fbq) return browser.fbq
  const pixel: Pixel = function (...args: unknown[]) {
    if (pixel.callMethod) pixel.callMethod(...args)
    else pixel.queue.push(args)
  } as Pixel
  pixel.queue = []
  pixel.push = pixel
  pixel.loaded = true
  pixel.disablePushState = true
  pixel.version = '2.0'
  browser.fbq = browser._fbq = pixel
  pixel('set', 'autoConfig', false, pixelId)
  pixel('init', pixelId)
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.append(script)
  return pixel
}

type EventName = 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase'
export function track(event: EventName, data?: Record<string, unknown>) {
  if (!configured || consent.value !== 'yes' || !storefront.includes(currentPage)) return
  try {
    loadPixel()('track', event, data ?? {})
  } catch {
    // A blocked or failed advertising script must never interrupt an order.
  }
}

function pageView() {
  track('PageView')
  if (currentPage === '/sign') track('ViewContent', { content_type: 'product', content_ids: ['sign-v1'] })
}

export function visit(path: string) {
  const page = path.replace(/\/$/, '') || '/'
  if (currentPage === page) return
  currentPage = page
  pageView()
}

export function chooseMarketing(allow: boolean) {
  const previous = consent.value
  consent.value = allow ? 'yes' : 'no'
  localStorage.setItem(key, consent.value)
  if (previous === consent.value) return
  browser.fbq?.('consent', allow ? 'grant' : 'revoke')
  if (allow) pageView()
}

export function added(productId: string, price: number, quantity: number) {
  track('AddToCart', {
    content_ids: [productId], content_type: 'product', currency: 'RSD',
    value: price * quantity, num_items: quantity
  })
}
