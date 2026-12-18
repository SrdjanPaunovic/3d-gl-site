<template>
  <div v-if="!limit" class="controls">
    <input v-model="search" type="search" class="form-control" :placeholder="placeholder" :aria-label="placeholder">
    <select v-model="sort" class="form-control" :aria-label="sr ? 'Sortiranje' : 'Sort by'">
      <option value="latest">{{ sr ? 'Najnovije' : 'Newest' }}</option>
      <option value="asc">{{ sr ? 'Cena rastuće' : 'Price low to high' }}</option>
      <option value="desc">{{ sr ? 'Cena opadajuće' : 'Price high to low' }}</option>
    </select>
  </div>
  <div v-if="store.loading" class="loading" role="status">
    <div class="spinner"></div>{{ t('common.loading') }}
  </div>
  <div v-else-if="store.error" class="empty-state" role="alert">
    <p>{{ sr ? 'Proizvodi trenutno nisu dostupni.' : 'Products are temporarily unavailable.' }}</p>
    <button class="btn btn-secondary" @click="store.fetchProducts()">{{ sr ? 'Pokušaj ponovo' : 'Retry' }}</button>
  </div>
  <div v-if="!store.loading && !store.error && !products.length" class="empty-state">
    <p>{{ search ? (sr ? 'Nema rezultata.' : 'No matching products.') : t('shop.noProducts') }}</p>
    <button v-if="search" class="btn btn-secondary" @click="search = ''">{{ sr ? 'Obriši pretragu' : 'Clear search' }}</button>
  </div>
  <template v-else>
    <div class="products-grid">
      <ProductCard v-for="product in products" :key="product === sign ? sign.id + language : product.id"
        :product="product" :customizable="product === sign"/>
    </div>
    <p class="preview-note">{{ sr ? 'Boje na ekranu su približne.' : 'Screen colors are approximate.' }}</p>
  </template>
</template>

<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue'
import { useProductsStore } from '@/stores/products'
import { useI18n } from '@/i18n'
import { examplePrice, signProduct } from '@/utils/signProduct'
import { giftProductId } from '@/utils/giftDesign'
import ProductCard from './ProductCard.vue'

const emit = defineEmits<{ ready: [] }>()
const props = defineProps<{ limit?: number }>()
const store = useProductsStore()
const { t, language } = useI18n()
const sr = computed(() => language.value === 'sr')
const placeholder = computed(() => sr.value ? 'Pretraži proizvode' : 'Search products')
const search = ref('')
const sort = ref('latest')

// A sample quote uses the same pricing as the editor. The sign is still
// customizable if pricing or the separate Firestore catalog is unavailable.
const samplePrice = ref(0)
const sign = computed(() => signProduct(sr.value, samplePrice.value))
examplePrice().then(price => { samplePrice.value = price })

if (!store.products.length) store.fetchProducts()

watchPostEffect(() => {
  if (!store.loading) emit('ready')
})

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'dj')
}

const products = computed(() => {
  const all = [sign.value, ...store.products]
  if (props.limit) return all.slice(0, props.limit)
  const query = normalize(search.value.trim())
  const matches = all.filter(product => {
    const keywords = product === sign.value
      ? '3D slova 3D ime natpis personalizovano 3D letters 3D name sign custom Mila'
      : product.id === giftProductId ? 'kartica poklon novac pare rođendan venčanje gift card money birthday wedding'
      : ''
    return normalize(product.name + ' ' + keywords).includes(query)
  })
  if (sort.value === 'latest') return matches
  return matches.sort((a, b) => {
    if (!samplePrice.value && (a === sign.value || b === sign.value)) return a === sign.value ? 1 : -1
    return (sort.value === 'asc' ? 1 : -1) * (a.price - b.price)
  })
})
</script>

<style scoped>
.preview-note { margin-top: 16px; color: var(--muted-color); font-size: .85rem; text-align: center; }
.products-grid:not(:has(.studio)) + .preview-note { display: none; }
.controls { display: flex; gap: 14px; margin-bottom: 28px; justify-content: space-between; }
input { max-width: 480px; min-width: 0; }
select { width: auto; }
@media(max-width: 540px) {
  .controls { flex-direction: column; }
  input { max-width: none; }
}
</style>
