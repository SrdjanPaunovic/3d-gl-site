<template>
  <div class="product-card" :class="{ studio: isStudio }">
    <div class="product-image-container" @click="openLightbox()">
      <FinishPreview
        :variants="selectedVariants"
        :src="isStudio ? gallery[previewIndex] : currentImage"
        :alt="previewIndex && isStudio ? galleryLabel(previewIndex) : product.name"
        class="product-image"
        :class="{ example: isStudio && previewIndex }"
        :style="{ objectPosition: isStudio ? framing(previewIndex) : currentImagePosition }"
      />
      <button class="zoom-btn" @click.stop="openLightbox()" :title="language === 'sr' ? 'Uvećaj' : 'View larger'">
        <ZoomIn :size="18"/>
      </button>
    </div>
    <div v-if="isStudio && gallery.length > 1" class="preview-strip">
      <button v-for="(url, index) in gallery" :key="index" type="button"
        class="lightbox-thumb" :class="{ active: previewIndex === index }"
        :aria-pressed="previewIndex === index" :title="galleryLabel(index)"
        @click="previewIndex = index">
        <FinishPreview :src="thumbnail(url)" :alt="galleryLabel(index)"
          :variants="selectedVariants" :style="{ objectPosition: framing(index) }" />
      </button>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <dialog v-if="showLightbox" ref="dialog" :aria-label="product.name" class="lightbox-overlay" @click.self="closeLightbox" @cancel.prevent="closeLightbox" @keydown.left="prevImage" @keydown.right="nextImage">
        <div class="lightbox-content" @click.stop>
          <button class="lightbox-close" aria-label="Close" @click="closeLightbox">
            <X/>
          </button>
          <button v-if="gallery.length > 1" aria-label="Previous" class="lightbox-nav prev" @click="prevImage">
            <ChevronLeft/>
          </button>
          <FinishPreview :key="galleryIndex" :src="gallery[galleryIndex]" :alt="galleryLabel(galleryIndex)"
            :variants="selectedVariants" class="lightbox-image" />
          <button v-if="gallery.length > 1" aria-label="Next" class="lightbox-nav next" @click="nextImage">
            <ChevronRight/>
          </button>
          <div v-if="gallery.length > 1" class="gallery-caption" aria-live="polite">
            {{ galleryLabel(galleryIndex) }} · {{ galleryIndex + 1 }} / {{ gallery.length }}
          </div>
          <div v-if="gallery.length > 1" class="lightbox-thumbnails">
            <button
              v-for="(url, index) in gallery"
              :key="index"
              class="lightbox-thumb"
              :class="{ active: galleryIndex === index }"
              :aria-pressed="galleryIndex === index"
              @click="galleryIndex = index"
            >
              <FinishPreview :variants="selectedVariants"
                :src="thumbnail(url)" :alt="galleryLabel(index)" :style="{ objectPosition: framing(index) }" />
            </button>
          </div>
        </div>
      </dialog>
    </Teleport>
    
    <div class="product-info">
      <h3 class="product-name">{{ product.name }}</h3>
      <div v-if="customizable" class="product-price">
        {{ displayPrice ? formatPrice(displayPrice) : (language === 'sr' ? 'Cena zavisi od dizajna' : 'Priced by design') }}
        <small v-if="displayPrice">{{ language === 'sr' ? 'za prikazani model' : 'for the design shown' }}</small>
      </div>
      <div v-else class="product-price">{{ formatPrice(displayPrice) }}</div>
      <p v-if="customizable" class="design-hint">{{ product.description }}</p>
      
      <!-- Variants -->
      <div v-if="hasVariants" class="product-variants">
        <div 
          v-for="variant in variantEntries" 
          :key="variant.name"
          class="variant-group"
        >
          <div class="variant-label">
            {{ variant.name }}
            <span v-if="variant.isColor"> · {{ selectedVariants[variant.name]?.value }}</span>
          </div>
          <div class="variant-options">
            <template v-for="item in variant.values" :key="getValue(item)">
              <!-- Color variant -->
              <button
                v-if="variant.isColor && getColorHex(item)"
                class="variant-option color-option"
                :aria-pressed="isSelected(variant.name, item)"
                :class="{ selected: isSelected(variant.name, item) }"
                  :style="{ backgroundColor: swatchColor(item) }"
                :title="getVariantTitle(item)"
                @click="selectVariant(variant.name, item)"
              />
              <!-- Regular variant -->
              <button
                v-else
                class="variant-option"
                :aria-pressed="isSelected(variant.name, item)"
                :class="{ selected: isSelected(variant.name, item) }"
                @click="selectVariant(variant.name, item)"
              >
                {{ getValue(item) }}
                <span v-if="getPriceModifier(item)" class="variant-price-mod">
                  {{ getPriceModifier(item) > 0 ? '+' : '' }}{{ getPriceModifier(item) }}
                </span>
              </button>
            </template>
          </div>
        </div>
      </div>
      
      <form v-if="customizable" class="sign-options" @submit.prevent="customize">
        <label class="variant-label">
          {{ language === 'sr' ? 'Ime na slovu' : 'Name on the letter' }}
          <input v-model="signName" type="text" class="form-control" maxlength="24" autocomplete="off"
            :placeholder="language === 'sr' ? 'Npr. Mila' : 'e.g. Mila'">
        </label>
        <button type="submit" class="btn btn-primary btn-add-to-cart">
          <Palette :size="18" aria-hidden="true"/>
          <span>{{ language === 'sr' ? 'Prilagodi' : 'Customize' }}</span>
        </button>
      </form>
      <button v-else-if="product.id === giftProductId" class="btn btn-primary btn-add-to-cart"
        @click="router.push({ path: '/gift-card', state: { giftOptions: JSON.stringify(selectedVariants) } })">
        <Palette :size="18" aria-hidden="true"/>
        {{ language === 'sr' ? 'Prilagodi čestitku' : 'Customize card' }}
      </button>
      <button v-else class="btn btn-primary btn-add-to-cart" @click="handleAddToCart">
        <ShoppingBag :size="18"/>
        <span>{{ t('shop.addToCart') }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import FinishPreview from './FinishPreview.vue'
import { useRouter } from 'vue-router'
import { signColors } from '@/utils/signProduct'
import { giftDisplayColor, giftProductId } from '@/utils/giftDesign'
import { Palette, ZoomIn, X, ChevronLeft, ChevronRight, ShoppingBag } from '@lucide/vue'
import { ref, computed, onBeforeUnmount, nextTick } from 'vue'
import type { Product, VariantValue, SelectedVariants, ProductImage, Variant } from '@/types'
import { storefrontProduct, studioIndex, thumbnail, usagePhotos } from '@/utils/studio'
import { useCartStore } from '@/stores/cart'
import { useToast } from '@/composables/useToast'
import { useI18n } from '@/i18n'
import { formatPrice } from '@/utils/format'

// Normalized variant entry for display
interface NormalizedVariant {
  name: string
  isColor: boolean
  values: VariantValue[]
}

const props = defineProps<{
  product: Product
  customizable?: boolean
}>()

const cartStore = useCartStore()
const toast = useToast()
const { t, language } = useI18n()
const product = computed(() => storefrontProduct(props.product))
const isStudio = computed(() => product.value !== props.product)

const currentImageIndex = ref(0)
const selectedVariants = ref<SelectedVariants>({})
const router = useRouter()
const signName = ref('')

function customize() {
  const hex = Object.values(selectedVariants.value)[0]?.colorHex
  const color = signColors.find(option => option.hex === hex)?.slug
  // Keep personal text out of shared links and advertising URLs.
  router.push({ path: '/sign', query: { color }, state: { signName: signName.value.trim() } })
}

const showLightbox = ref(false)

// Lightbox functions
const dialog = ref<HTMLDialogElement>()
const galleryIndex = ref(0)
const previewIndex = ref(0)
const gallery = computed(() => {
  if (isStudio.value) return [currentImage.value, ...usagePhotos(product.value, currentImageIndex.value)]
  return product.value.images?.length ? product.value.images.map(getImageUrl) : [currentImage.value]
})

function galleryLabel(index: number) {
  if (!isStudio.value) return product.value.name
  const sr = language.value === 'sr'
  if (index === 0) return sr ? 'Izabrana varijanta' : 'Selected finish'
  const labels: Record<string, string> = {
    'book-and-mug': sr ? 'Stalak za knjigu i podmetač za šolju' : 'Book rest and cup coaster',
    'page-holder': sr ? 'Držač za stranice na palcu' : 'Holding the book open with the thumb grip',
    'book-rest': sr ? 'Knjiga na stalku' : 'Saving your place on the stand',
    gift: sr ? 'Primer sa novčanicom' : 'Example with a rolled banknote'
  }
  const name = gallery.value[index].split('/').pop()?.split('.')[0] ?? ''
  return labels[name] ?? (sr ? 'Proizvod u upotrebi' : 'In use')
}

function framing(index: number) {
  const url = gallery.value[index]
  if (!url?.startsWith('/in-use/')) return 'center'
  return /book-|page-holder/.test(url) ? 'center 88%' : 'center 72%'
}

function openLightbox() {
  galleryIndex.value = isStudio.value ? previewIndex.value : currentImageIndex.value
  showLightbox.value = true
  nextTick(() => dialog.value?.showModal())
  document.body.style.overflow = 'hidden'
}

function closeLightbox() {
  dialog.value?.close()
  showLightbox.value = false
  document.body.style.overflow = ''
}

onBeforeUnmount(() => { if (showLightbox.value) closeLightbox() })

function prevImage() {
  galleryIndex.value = (galleryIndex.value + gallery.value.length - 1) % gallery.value.length
}

function nextImage() {
  galleryIndex.value = (galleryIndex.value + 1) % gallery.value.length
}

// Type guard to check if variants are in array format (Variant[])
function isVariantArray(variants: Variant[] | Record<string, VariantValue[]>): variants is Variant[] {
  return Array.isArray(variants) && variants.length > 0 && 'name' in variants[0]
}

// Normalize variants to a consistent format for display
function normalizeVariants(variants: Variant[] | Record<string, VariantValue[]>): NormalizedVariant[] {
  if (!variants) return []
  
  // Handle array format: Variant[]
  if (isVariantArray(variants)) {
    return variants.map(v => ({
      name: v.name,
      isColor: v.isColor || false,
      values: v.values || []
    }))
  }
  
  // Handle object format: { variantName: VariantValue[] }
  return Object.entries(variants).map(([name, values]) => ({
    name,
    isColor: name.toLowerCase() === 'color' || name.toLowerCase() === 'boja',
    values: values || []
  }))
}

// Initialize with first variant of each type
function initializeVariants() {
  const normalized = normalizeVariants(props.product.variants)
  normalized.forEach(variant => {
    if (variant.values.length > 0) {
      const first = product.value.images?.[0]
      const shown = isStudio.value && first && isProductImage(first)
        ? first.linkedVariants?.find(link => link.type === variant.name)?.value
        : undefined
      const firstValue = variant.values.find(option =>
        getValue(option) === shown && !getPriceModifier(option)
      ) ?? variant.values[0]
      selectedVariants.value[variant.name] = {
        value: getValue(firstValue),
        priceModifier: getPriceModifier(firstValue),
        colorHex: getColorHex(firstValue)
      }
    }
  })
}

initializeVariants()

const hasVariants = computed(() => {
  const variants = props.product.variants
  if (!variants) return false
  if (Array.isArray(variants)) return variants.length > 0
  return Object.keys(variants).length > 0
})

// Get normalized variant entries for display
const variantEntries = computed((): NormalizedVariant[] => {
  if (!props.product.variants) return []
  return normalizeVariants(props.product.variants)
})

// Type guard for ProductImage
function isProductImage(img: string | ProductImage): img is ProductImage {
  return typeof img === 'object' && 'url' in img
}

// Helper to get image URL from string or ProductImage
function getImageUrl(img: string | { url: string }): string {
  return typeof img === 'string' ? img : img.url
}

// Helper to get image position for cropping
function getImagePosition(img: string | ProductImage | { positionX?: number; positionY?: number }): string {
  if (typeof img === 'string') return '50% 50%'
  const x = 'positionX' in img ? (img.positionX ?? 50) : 50
  const y = 'positionY' in img ? (img.positionY ?? 50) : 50
  return `${x}% ${y}%`
}

const currentImage = computed(() => {
  const images = product.value.images
  if (images?.length > 0) {
    return getImageUrl(images[currentImageIndex.value] ?? images[0])
  }
  return product.value.image || '/mark.svg'
})

const currentImagePosition = computed(() => {
  const images = product.value.images
  if (images?.length > 0) {
    return getImagePosition(images[currentImageIndex.value] ?? images[0])
  }
  return '50% 50%'
})

const displayPrice = computed(() => {
  let total = props.product.price
  Object.values(selectedVariants.value).forEach(variant => {
    if (variant?.priceModifier) {
      total += variant.priceModifier
    }
  })
  return total
})

// Helper functions for variant values (handles both old string and new object format)
function getValue(item: VariantValue | string): string {
  return typeof item === 'string' ? item : item.value
}

function getColorHex(item: VariantValue | string): string {
  return typeof item === 'object' ? (item.colorHex || '') : ''
}

function swatchColor(item: VariantValue | string) {
  const hex = getColorHex(item)
  return props.product.id === giftProductId ? giftDisplayColor(hex) : hex
}

function getPriceModifier(item: VariantValue | string): number {
  return typeof item === 'object' ? (item.priceModifier || 0) : 0
}

function getVariantTitle(item: VariantValue | string): string {
  const value = getValue(item)
  const modifier = getPriceModifier(item)
  return modifier ? `${value} (${modifier > 0 ? '+' : ''}${modifier} RSD)` : value
}

function isSelected(variantName: string, item: VariantValue | string): boolean {
  return selectedVariants.value[variantName]?.value === getValue(item)
}

function selectVariant(variantName: string, item: VariantValue | string): void {
  selectedVariants.value[variantName] = {
    value: getValue(item),
    priceModifier: getPriceModifier(item),
    colorHex: getColorHex(item)
  }
  
  // Switch to linked image if available (only for ProductImage format)
  const value = getValue(item)
  const images = product.value.images
  if (images && images.length > 0) {
    if (isStudio.value) {
      currentImageIndex.value = studioIndex(images as ProductImage[], selectedVariants.value)
      return
    }
    const linkedImageIndex = images.findIndex((img) => {
      if (!isProductImage(img)) return false
      return img.linkedVariants?.some((lv) => lv.type === variantName && lv.value === value)
    })
    if (linkedImageIndex > -1) {
      currentImageIndex.value = linkedImageIndex
    }
  }
}

function handleAddToCart(): void {
  cartStore.addItem(props.product, selectedVariants.value)
  toast.show(t('shop.addedToCart'), 'success')
}
</script>

<style lang="scss" scoped>
.product-card {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease;
  display: flex;
  flex-direction: column;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
    background: var(--card-bg-hover);
  }
}

.product-image-container {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.2);
  cursor: pointer;
}

.preview-strip {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 12px 0 0;

  .lightbox-thumb {
    width: 48px;
    height: 48px;
    border-radius: 9px;
    opacity: .84;
    img { display: block; }
    &:hover, &.active { opacity: 1; }
  }
}

.zoom-btn:focus-visible { opacity: 1; }
.zoom-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  opacity: .9;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: var(--primary-color);
    transform: scale(1.1);
  }
}

.product-card:hover .zoom-btn {
  opacity: 1;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.studio .product-image:not(.example) { object-fit: contain; }
@media (hover: hover) {
  .product-image-container:hover .product-image { transform: scale(1.05); }
}
.studio .product-image-container { background: #d3d4da; }

.product-info {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.product-name {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-color);
  line-height: 1.3;
}

.product-price {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 1rem;
}

.product-price small, .design-hint {
  font-size: .875rem;
  color: var(--muted-color);
  font-weight: 400;
}
.design-hint { margin-bottom: 1rem; }
.sign-options {
  display: flex;
  flex-direction: column;
  flex: 1;
  label { margin-bottom: 1.25rem; }
  input { display: block; margin-top: .5rem; }
}

.product-variants {
  margin-bottom: 1rem;
}

.variant-group {
  margin-bottom: 0.75rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.variant-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-color);
  span { font-weight: 400; color: var(--muted-color); }
  margin-bottom: 0.5rem;
}

.variant-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.variant-option {
  padding: 0.4rem 0.75rem;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-color);
  font-size: 0.8rem;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  
  &:hover {
    border-color: var(--primary-color);
    background: rgba(61, 193, 247, 0.1);
  }
  
  &.selected {
    border-color: var(--primary-color);
    background: rgba(61, 193, 247, 0.2);
    color: var(--primary-color);
  }
  
  &.color-option {
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 50%;
    border-width: 2px;
    
    &.selected {
      box-shadow: 0 0 0 3px var(--bg-color), 0 0 0 5px var(--primary-color);
    }
  }
}

.variant-price-mod {
  font-size: 0.7rem;
  color: var(--accent-color);
  font-weight: 500;
}

.btn-add-to-cart {
  width: 100%;
  margin-top: auto;
  padding: 0.85rem 1.25rem;
  
  i {
    font-size: 1rem;
  }
  
  span {
    font-weight: 600;
  }
}

/* Lightbox */
.lightbox-overlay {
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  border: 0;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.lightbox-content {
  position: relative;
  width: min(90vw, 85vh);
  max-height: 95dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.lightbox-image {
  max-width: 100%;
  width: 100%;
  height: min(72dvh, calc(100dvh - 170px));
  min-height: 0;
  flex-shrink: 0;
  object-fit: contain;
  border-radius: 8px;
}

.lightbox-close {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1;
  width: 44px;
  height: 44px;
  background: rgba(10, 16, 30, 0.65);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
  }
}

.lightbox-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: rgba(10, 16, 30, 0.65);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: var(--primary-color);
    transform: translateY(-50%) scale(1.1);
  }
  
  &.prev {
    left: 10px;
  }
  
  &.next {
    right: 10px;
  }
}

.gallery-caption {
  color: white;
  text-align: center;
  font-size: .9rem;
  line-height: 1.35;
}

.lightbox-thumbnails {
  max-width: 100%;
  overflow-x: auto;
  display: flex;
  gap: 8px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.lightbox-thumb {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border: 2px solid transparent;
  border-radius: 6px;
  padding: 0;
  cursor: pointer;
  overflow: hidden;
  opacity: 0.5;
  transition: all 0.2s ease;
  background: transparent;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  &:hover {
    opacity: 0.8;
  }
  
  &.active {
    opacity: 1;
    border-color: var(--primary-color);
  }
}

@media (max-width: 768px) {
  .lightbox-nav {
    width: 40px;
    height: 40px;
    
    &.prev {
      left: 10px;
    }
    
    &.next {
      right: 10px;
    }
  }
  
  .lightbox-close {
    top: 10px;
    right: 10px;
  }
  
  .lightbox-thumb {
    width: 50px;
    height: 50px;
  }
}
</style>
