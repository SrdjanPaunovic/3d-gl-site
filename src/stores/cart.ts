import { added } from '@/marketing'
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { signQuote } from '@/utils/signQuote'
import type { CartItem, SelectedVariants, Product, ProductImage } from '@/types'

const STORAGE_KEY = '3dgadgets_cart'

// Type guard for ProductImage
function isProductImage(img: string | ProductImage): img is ProductImage {
  return typeof img === 'object' && 'url' in img
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const quoted = ref(new Set<string>())
  const quoting = ref(false)
  const priceChanged = ref(false)
  const hasSigns = computed(() => items.value.some(item => item.design))
  const needsQuote = computed(() => items.value.filter(item => item.design && !quoted.value.has(item.itemKey)))
  const quoteFailed = computed(() => !quoting.value && needsQuote.value.length > 0)

  // Recheck persisted cart lines once per session. Checkout still verifies the full order.
  async function refreshSignPrices() {
    if (quoting.value || !needsQuote.value.length) return
    quoting.value = true
    try {
      for (const item of needsQuote.value) {
        if (!item.design || !items.value.includes(item)) continue
        const price = await signQuote(item.design)
        if (!items.value.includes(item)) continue
        if (price !== item.price) priceChanged.value = true
        item.price = item.basePrice = price
        quoted.value.add(item.itemKey)
      }
      save()
    } catch {
      // Remaining unconfirmed lines keep checkout disabled until retry or removal.
    } finally {
      quoting.value = false
    }
  }

  // Initialize from localStorage
  function init(): void {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const saved = JSON.parse(stored)
        if (Array.isArray(saved)) items.value = saved
      } catch {
        // Ignore invalid data so visitors can start a new cart.
      }
    }
  }

  // Save to localStorage
  function save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
  }

  // Computed properties
  const count = computed(() => 
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const total = computed(() => 
    items.value.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  )

  const isEmpty = computed(() => items.value.length === 0)

  // Order summary with shipping
  const summary = computed(() => {
    const subtotal = items.value.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    // Free shipping over 6000 RSD, otherwise 450 RSD
    const shipping = subtotal >= 6000 ? 0 : (subtotal > 0 ? 450 : 0)
    const total = subtotal + shipping

    return {
      subtotal,
      shipping,
      total,
      freeShippingThreshold: 6000,
      amountToFreeShipping: Math.max(0, 6000 - subtotal)
    }
  })

  // Calculate price modifier from selected variants
  function calculatePriceModifier(selectedVariants: SelectedVariants): number {
    let totalModifier = 0
    Object.values(selectedVariants).forEach(variant => {
      if (variant?.priceModifier) {
        totalModifier += variant.priceModifier
      }
    })
    return totalModifier
  }

  // Add item to cart
  function addItem(product: Product, selectedVariants: SelectedVariants, quantity: number = 1): void {
    // Create unique key based on product ID and variants
    const variantKey = Object.entries(selectedVariants)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v.value}`)
      .join('|')
    const itemKey = `${product.id}-${variantKey}`

    // Calculate total price including variant modifiers
    const priceModifier = calculatePriceModifier(selectedVariants)
    const finalPrice = product.price + priceModifier

    // Check if item already exists
    const existingIndex = items.value.findIndex(item => item.itemKey === itemKey)

    if (existingIndex > -1) {
      items.value[existingIndex].quantity += quantity
    } else {
      // Get main image URL
      let imageUrl = ''
      if (product.images?.length > 0) {
        const firstImage = product.images[0]
        if (typeof firstImage === 'string') {
          imageUrl = firstImage
        } else {
          const mainImage = product.images.find((img) => isProductImage(img) && img.isMain) || firstImage
          imageUrl = typeof mainImage === 'string' ? mainImage : mainImage.url
        }
      } else if (product.image) {
        imageUrl = product.image
      }

      items.value.push({
        itemKey,
        productId: product.id,
        name: product.name,
        basePrice: product.price,
        price: finalPrice,
        priceModifier,
        image: imageUrl,
        variants: { ...selectedVariants },
        quantity
      })
    }

    save()
    added(product.id, finalPrice, quantity)
  }

  function saveCustom(item: CartItem) {
    if (item.design) quoted.value.add(item.itemKey)
    const index = items.value.findIndex(i => i.itemKey === item.itemKey)
    if (index < 0) items.value.push(item)
    else items.value[index] = item
    save()
    if (index < 0) added(item.productId, item.price, item.quantity)
  }

  // Update item quantity
  function updateQuantity(itemKey: string, quantity: number): void {
    const index = items.value.findIndex(item => item.itemKey === itemKey)
    
    if (index > -1) {
      if (quantity <= 0) {
        items.value.splice(index, 1)
      } else {
        items.value[index].quantity = quantity
      }
      save()
    }
  }

  // Remove item from cart
  function removeItem(itemKey: string): void {
    items.value = items.value.filter(item => item.itemKey !== itemKey)
    save()
  }

  // Clear entire cart
  function clearCart(): void {
    items.value = []
    quoted.value.clear()
    priceChanged.value = false
    localStorage.removeItem(STORAGE_KEY)
  }

  // Format variants for display
  function formatVariants(variants: SelectedVariants): string {
    return Object.entries(variants)
      .map(([key, val]) => `${key}: ${val.value}`)
      .join(', ')
  }

  // Initialize on store creation
  init()

  return {
    items,
    count,
    total,
    isEmpty,
    summary,
    hasSigns,
    quoting,
    quoteFailed,
    priceChanged,
    refreshSignPrices,
    addItem,
    saveSign: saveCustom,
    saveGift: saveCustom,
    updateQuantity,
    removeItem,
    clearCart,
    formatVariants
  }
})
