<template>
  <main class="wrap sign-page">
    <iframe ref="frame" :data-design="JSON.stringify(existing?.design)" title="3D"
      src="/sign/editor.html" />
    <div class="actions">
      <span role="status">{{ error || (price ? formatPrice(price) : sr ? 'Priprema…' : 'Preparing…') }}</span>
      <button v-if="retry" class="btn" @click="requestPrice">{{ sr ? 'Pokušaj ponovo' : 'Retry' }}</button>
      <button class="btn btn-primary" :disabled="!price" @click="save">
        {{ existing ? (sr ? 'Sačuvaj' : 'Save changes') : (sr ? 'Dodaj u korpu' : 'Add to cart') }}
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useI18n } from '@/i18n'
import { formatPrice } from '@/utils/format'
import type { SignDesign } from '@/types'

const cart = useCartStore()
const router = useRouter()
const edit = useRoute().query.edit
const existing = cart.items.find(i => i.itemKey === edit && i.design)
const { language } = useI18n()
const sr = computed(() => language.value === 'sr')
const frame = ref<HTMLIFrameElement>()
const error = ref('')
const price = ref(0)
const retry = ref(false)
let design: SignDesign | null = null
let timer: number
let request: AbortController | undefined

function changed(event: MessageEvent) {
  if (event.origin !== location.origin || event.source !== frame.value?.contentWindow || event.data?.type !== 'sign') return
  clearTimeout(timer)
  request?.abort()
  retry.value = false
  price.value = 0
  design = event.data.design
  error.value = event.data.issue
  if (design && !error.value) timer = window.setTimeout(requestPrice, 180)
}

async function requestPrice() {
  const controller = new AbortController()
  request = controller
  retry.value = false
  error.value = ''
  try {
    const response = await fetch('/api/sign/quote', {
      method: 'POST', signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ design })
    })
    if (!response.ok) throw new Error()
    const data = await response.json()
    if (!Number.isSafeInteger(data.price) || data.price <= 0) throw new Error()
    if (!controller.signal.aborted) price.value = data.price
  } catch {
    if (controller.signal.aborted) return
    retry.value = true
    error.value = sr.value ? 'Cena trenutno nije dostupna.' : 'Price unavailable.'
  }
}

function save() {
  if (!design || !price.value) return
  const details = [design.letterHeight + ' mm', ...design.widgets.map(w => w.text || w.kind)]
  if (design.stand) details.push(sr.value ? 'Postolje' : 'Stand')
  cart.saveSign({
    productId: 'sign-v1', itemKey: existing?.itemKey ?? crypto.randomUUID(), design,
    name: '3D · ' + design.name, image: '/logo-transparent.png', quantity: existing?.quantity ?? 1,
    variants: { '3D': { value: details.join(' · '), priceModifier: 0 } },
    basePrice: price.value, price: price.value, priceModifier: 0
  })
  price.value = 0
  router.push('/cart')
}

window.addEventListener('message', changed)
onBeforeUnmount(() => {
  window.removeEventListener('message', changed)
  clearTimeout(timer)
  request?.abort()
})
</script>

<style scoped>
.sign-page { display: flex; flex-direction: column; height: max(540px, calc(100dvh - 100px)); }
iframe { width: 100%; flex: 1; border: none; }
.actions { display: flex; align-items: center; justify-content: flex-end; gap: 12px; padding: 10px 0; }
</style>
