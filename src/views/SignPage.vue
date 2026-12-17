<template>
  <main class="wrap sign-page">
    <div class="title">
      <RouterLink class="eyebrow" to="/shop">{{ t('shop.title') }}</RouterLink>
      <h1>{{ sr ? 'Napravi' : 'Design a' }} <span>{{ sr ? '3D ime' : '3D name sign' }}</span></h1>
    </div>
    <iframe ref="frame" :data-color="color?.hex" :data-name="signName"
      :data-design="JSON.stringify(existing?.design)" :title="sr ? 'Podešavanje natpisa' : 'Sign editor'"
      src="/sign/editor.html" />
    <div class="actions">
      <span role="status" :class="{ price, error }">{{ error || (price ? formatPrice(price) : sr ? 'Priprema…' : 'Preparing…') }}</span>
      <button v-if="retry" class="btn btn-secondary" @click="requestPrice">{{ sr ? 'Pokušaj ponovo' : 'Retry' }}</button>
      <button class="btn btn-primary" :disabled="!price" @click="save">
        <ShoppingBag :size="18" aria-hidden="true" />
        {{ existing ? (sr ? 'Sačuvaj' : 'Save changes') : (sr ? 'Dodaj u korpu' : 'Add to cart') }}
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ShoppingBag } from '@lucide/vue'
import { useCartStore } from '@/stores/cart'
import { useI18n } from '@/i18n'
import { formatPrice } from '@/utils/format'
import { signColors } from '@/utils/signProduct'
import { signQuote } from '@/utils/signQuote'
import type { SignDesign } from '@/types'

const cart = useCartStore()
const router = useRouter()
const { edit, color: slug } = useRoute().query
const signName = typeof history.state?.signName === 'string' ? history.state.signName.slice(0, 24) : ''
const color = signColors.find(option => option.slug === slug)
const existing = cart.items.find(i => i.itemKey === edit && i.design)
const { language, t } = useI18n()
const sr = computed(() => language.value === 'sr')
const frame = ref<HTMLIFrameElement>()
const error = ref('')
const price = ref(0)
const retry = ref(false)
let design: SignDesign | null = null
let timer: number
let request: AbortController | undefined

function changed(event: MessageEvent) {
  if (event.origin !== location.origin || event.source !== frame.value?.contentWindow) return
  if (event.data?.type === 'sign-colors') {
    if (design) Object.assign(design, event.data.colors)
    return
  }
  if (event.data?.type !== 'sign') return
  clearTimeout(timer)
  request?.abort()
  retry.value = false
  price.value = 0
  design = event.data.design
  error.value = event.data.issue
  if (design && !error.value) timer = window.setTimeout(requestPrice, 180)
}

async function requestPrice() {
  if (!design) return
  const controller = new AbortController()
  request = controller
  retry.value = false
  error.value = ''
  try {
    const amount = await signQuote(design, controller.signal)
    if (!controller.signal.aborted) price.value = amount
  } catch {
    if (controller.signal.aborted) return
    retry.value = true
    error.value = sr.value ? 'Cena trenutno nije dostupna.' : 'Price unavailable.'
  }
}

function save() {
  if (!design || !price.value) return
  const details = [design.letterHeight + ' mm', ...design.widgets.map(w => w.text || w.kind)]
  if (design.stand) details.push((sr.value ? 'Postolje ' : 'Base ') + (design.cStand ?? design.cShell))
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

<style scoped lang="scss">
.sign-page {
  flex: none;
  display: grid;
  grid-template: "title actions" auto "editor editor" 1fr / auto 1fr;
  height: clamp(590px, calc(100dvh - 81px), 990px);
  padding-block: clamp(16px, 3vh, 36px);
  gap: 18px;
}
.title { grid-area: title; align-self: center; }
.eyebrow { width: fit-content; font-size: 11px; gap: 10px; }
h1 {
  margin: 4px 0 0;
  font-size: clamp(28px, 3vw, 46px);
  letter-spacing: -.055em;
  span { background: var(--brand-gradient); background-clip: text; color: transparent; }
}
iframe {
  grid-area: editor;
  width: 100%;
  height: 100%;
  min-height: 0;
  border-radius: 18px;
  border: 1px solid var(--border-color);
  background: var(--card-bg);
}
.actions {
  grid-area: actions;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 20px;
  .btn { border-radius: 30px; white-space: nowrap; }
  span { font-size: 14px; color: var(--muted-color); }
  .price { font-size: 24px; letter-spacing: -.035em; font-weight: 700; color: var(--primary-color); }
  .error { color: var(--warning-color); max-width: 250px; line-height: 1.3; }
}
@media (max-width: 800px) {
  .sign-page {
    grid-template: "title" auto "editor" 1fr "actions" auto / 100%;
    gap: 10px;
    height: max(585px, calc(100dvh - 69px));
    padding-block: 10px;
  }
  .title { display: flex; align-items: center; justify-content: space-between; }
  .eyebrow { order: 1; }
  h1 { margin: 0; font-size: 24px; }
  .actions {
    justify-content: space-between;
    gap: 8px;
    .btn { font-size: 14px; padding: 12px 16px; }
    .price { font-size: 20px; }
    .error { font-size: 12px; }
    .btn-secondary + .btn { display: none; }
  }
}
@media (max-width: 450px) { .eyebrow { display: none; } }
</style>
