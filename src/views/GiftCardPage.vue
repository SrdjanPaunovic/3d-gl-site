<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Banknote, Check, ChevronLeft, Move, Redo2, ShoppingBag, Undo2 } from '@lucide/vue'
import GiftControls from '@/components/shop/GiftControls.vue'
import GiftPreview from '@/components/shop/GiftPreview.vue'
import { useI18n } from '@/i18n'
import { useProductsStore } from '@/stores/products'
import { useCartStore } from '@/stores/cart'
import { formatPrice } from '@/utils/format'
import { giftLayout, textOverlap } from '@/utils/giftLayout'
import { giftDisplayColor, giftProductId, occasions, template, validateGiftDesign, type GiftDesign } from '@/utils/giftDesign'
import type { Product, SelectedVariants, VariantValue } from '@/types'

const { language, t } = useI18n()
const sr = computed(() => language.value === 'sr')
const cart = useCartStore()
const store = useProductsStore()
const router = useRouter()
const { edit } = useRoute().query
const existing = cart.items.find(i => i.productId === giftProductId && i.itemKey === edit && validateGiftDesign(i.giftDesign))
const product = shallowRef<Product>()
const loading = ref(false)
const selected = ref(-1)
const money = ref(false)
const invalid = ref(true)
const overlap = ref(false)
const initial = existing?.giftDesign ?? template(0, sr.value)
const current = shallowRef({ design: initial, variants: {} as SelectedVariants })
const past = ref<typeof current.value[]>([])
const future = ref<typeof current.value[]>([])
const design = computed({
  get: () => current.value.design,
  set: (value: GiftDesign) => change(value)
})
const groups = computed(() => {
  const variants = product.value?.variants ?? []
  const entries = Array.isArray(variants) ? variants : Object.entries(variants).map(([name, values]) => ({ name, values }))
  return entries.filter(g => g.values.length).map(({ name, values }) => ({
    name, values: values.map((v: VariantValue | string) => typeof v === 'string' ? { value: v, priceModifier: 0 } : v)
  }))
})
const price = computed(() => Object.values(current.value.variants).reduce(
  (sum, option) => sum + Number(option.priceModifier || 0), Number(product.value?.price || 0)
))
const ready = computed(() => !invalid.value && validateGiftDesign(design.value, current.value.variants) && price.value > 0)

function colors(value: GiftDesign, variants: SelectedVariants) {
  return { ...value, background: variants['Boja kartice']?.colorHex || value.background,
    ink: variants['Boja teksta']?.colorHex || value.ink }
}

async function load() {
  loading.value = true
  product.value = store.products.find(p => p.id === giftProductId) ?? await store.getProduct(giftProductId) ?? undefined
  const preferred = existing?.variants ?? JSON.parse(history.state?.giftOptions || '{}')
  const variants: SelectedVariants = {}
  for (const { name, values } of groups.value) {
    variants[name] = values.find(v => v.value === preferred[name]?.value) ?? values[0]
  }
  current.value = { design: colors(initial, variants), variants }
  loading.value = false
}
load()

// Treat consecutive drag, slider or typing events as a single undo step.
let lastChange = 0
let lastField = ''
function change(value: GiftDesign, variants = current.value.variants, separate = false) {
  const now = performance.now()
  const old = design.value
  const field = selected.value + ':' + (Object.keys(old) as (keyof GiftDesign)[])
    .filter(key => old[key] !== value[key]).map(key => key === 'y' ? 'x' : key)[0]
  if (separate || field !== lastField || now - lastChange > 450 || old.decorations.length !== value.decorations.length) {
    past.value.push(current.value)
    if (past.value.length > 60) past.value.shift()
  }
  lastChange = now
  lastField = separate ? '' : field
  future.value = []
  current.value = { design: value, variants }
}
function revert(redo = false) {
  const previous = (redo ? future : past).value.pop()
  if (!previous) return
  const target = redo ? past : future
  target.value.push(current.value)
  current.value = previous
  selected.value = -1
  lastField = ''
}
function preset(index: number) {
  selected.value = -1
  change(colors(template(index, sr.value), current.value.variants), current.value.variants, true)
}
const fittedSize = computed(() => {
  if (!overlap.value || invalid.value) return
  for (let size = design.value.size - 1; size >= 20; size--) {
    if (!textOverlap(giftLayout({ ...design.value, size }))) return size
  }
})
function choose(name: string, option: VariantValue) {
  if (current.value.variants[name]?.value === option.value) return
  const variants = { ...current.value.variants, [name]: option }
  change(colors(design.value, variants), variants, true)
}
function save() {
  if (!ready.value || !product.value) return
  const item = product.value
  cart.saveGift({
    itemKey: existing?.itemKey ?? crypto.randomUUID(), productId: item.id, name: item.name, image: item.image,
    quantity: existing?.quantity ?? 1, basePrice: item.price, price: price.value, priceModifier: price.value - item.price,
    variants: current.value.variants, giftDesign: design.value
  })
  router.push('/cart')
}
</script>

<template>
  <main class="wrap designer">
    <div class="heading">
      <div>
        <RouterLink to="/shop"><ChevronLeft :size="15"/>{{ t('shop.title') }}</RouterLink>
        <h1>{{ sr ? 'Čestitka za' : 'Money' }} <span>{{ sr ? 'novac' : 'gift card' }}</span></h1>
      </div>
      <div v-if="product" class="purchase">
        <strong>{{ formatPrice(price) }}</strong>
        <button class="btn btn-primary" :disabled="!ready" @click="save">
          <ShoppingBag :size="18"/>
          {{ existing ? (sr ? 'Sačuvaj izmene' : 'Save changes') : (sr ? 'Dodaj u korpu' : 'Add to cart') }}
        </button>
      </div>
    </div>
    <div v-if="loading" class="loading" role="status">{{ t('common.loading') }}</div>
    <div v-else-if="!product" class="empty-state" role="alert">
      <p>{{ sr ? 'Čestitka trenutno nije dostupna.' : 'Card unavailable.' }}</p>
      <button class="btn btn-secondary" @click="load">{{ sr ? 'Pokušaj ponovo' : 'Retry' }}</button>
    </div>
    <div v-else class="workspace">
      <section class="stage">
        <div class="tools">
          <button :disabled="!past.length" :title="sr ? 'Poništi' : 'Undo'" @click="revert()"><Undo2 :size="18"/></button>
          <button :disabled="!future.length" :title="sr ? 'Vrati' : 'Redo'" @click="revert(true)"><Redo2 :size="18"/></button>
          <button :aria-pressed="money" @click="money = !money"><Banknote :size="18"/>{{ sr ? 'Sa novčanicom' : 'Show banknote' }}</button>
        </div>
        <div class="canvas">
          <GiftPreview v-model:design="design" v-model:selected="selected" interactive :sr="sr" :money="money"
            @invalid="invalid = $event" @overlap="overlap = $event"/>
        </div>
        <p v-if="design.background.toLowerCase() === design.ink.toLowerCase()" role="alert">
          {{ sr ? 'Izaberi različite boje za karticu i tekst.' : 'Choose different colors for the card and text.' }}
        </p>
        <p v-else-if="!ready" role="alert">{{ sr ? 'Proveri da li poruka staje u tri reda i da li je čitljiva.' : 'Check that your message fits in three lines and is legible.' }}</p>
        <p v-else-if="overlap" role="status">
          {{ sr ? 'Proveri da li ukras prekriva tekst.' : 'Check for overlapping artwork.' }}
          <button v-if="fittedSize" @click="design = { ...design, size: fittedSize }">{{ sr ? 'Uklopi tekst' : 'Fit text' }}</button>
        </p>
        <p v-else><Move :size="15"/>{{ sr ? 'Prevuci tekst ili ukras na željeno mesto.' : 'Drag text or decorations to reposition them.' }}</p>
      </section>
      <aside>
        <div class="presets">
          <button v-for="(item, i) in occasions" :key="i" @click="preset(i)">{{ sr ? item.sr : item.en }}</button>
        </div>
        <GiftControls v-model:design="design" v-model:selected="selected" :sr="sr"/>
        <div v-for="{ name, values } in groups" :key="name" class="colors" role="group" :aria-label="name">
          <span>{{ sr ? name : name === 'Boja kartice' ? 'Card color' : name === 'Boja teksta' ? 'Text color' : name }}
            <strong>{{ current.variants[name]?.value }}</strong>
          </span>
          <button v-for="v in values" :key="v.value" :title="v.value"
            :aria-pressed="current.variants[name]?.value === v.value"
            :style="{ backgroundColor: v.colorHex && giftDisplayColor(v.colorHex) }" @click="choose(name, v)">
            <template v-if="!v.colorHex">{{ v.value }}</template>
            <Check v-else-if="current.variants[name]?.value === v.value" :size="16"/>
          </button>
        </div>
      </aside>
    </div>
  </main>
</template>

<style scoped lang="scss">
.designer { padding-block: 24px 44px; }
.heading, .purchase, .tools, .colors, .presets, .stage p, .heading a {
  display: flex;
  align-items: center;
  gap: 10px;
}
.heading { justify-content: space-between; margin-bottom: 20px; }
.heading a { width: fit-content; font-size: 14px; gap: 4px; }
h1 {
  margin: 2px 0 0;
  font-size: clamp(30px, 3vw, 46px);
  letter-spacing: -.05em;
  span { background: var(--brand-gradient); background-clip: text; color: transparent; }
}
.purchase {
  gap: 20px;
  strong { color: var(--primary-color); font-size: 23px; }
  button { border-radius: 30px; }
}
.workspace { display: grid; grid-template-columns: minmax(0, 1fr) 398px; align-items: start; gap: 20px; }
aside, .stage { border: 1px solid var(--border-color); border-radius: 20px; background: var(--card-bg); padding: 20px; }
.stage {
  position: sticky;
  top: 96px;
  background: radial-gradient(ellipse at 50% 40%, #304159, #162438 65%, #111c30);
  p { justify-content: center; font-size: 13px; color: var(--muted-color); }
  [role=alert], [role=status] { color: var(--warning-color); }
  [role=status] button { padding-inline: 10px; flex-shrink: 0; }
}
.canvas {
  width: min(87%, 72dvh, 680px);
  margin: clamp(24px, 5vh, 64px) auto;
  filter: drop-shadow(0 16px 16px #03061166);
}
.workspace button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  color: inherit;
  background: #080e1c80;
  border: 1px solid var(--border-color);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  border-radius: 10px;
  min-height: 36px;
  min-width: 36px;
  &:disabled { opacity: .4; cursor: default; }
  &:hover:enabled, &[aria-pressed=true] { border-color: var(--primary-color); color: var(--primary-color); }
}
.tools button:last-child { margin-left: auto; padding-inline: 12px; border-radius: 24px; }
.presets { gap: 5px; margin-bottom: 16px; button { flex: auto; } }
.colors {
  flex-wrap: wrap;
  gap: 9px;
  border-top: 1px solid var(--border-color);
  margin-top: 14px;
  padding-top: 12px;
  font-size: 14px;
  span { display: flex; justify-content: space-between; width: 100%; }
  strong { color: var(--muted-color); }
  button { border-radius: 30px; border: 2px solid var(--border-color); }
  [aria-pressed=true] { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  svg { color: white; filter: drop-shadow(0 1px 2px black); }
}
@media (max-width: 960px) {
  .designer { max-width: 650px; padding: 14px 0 90px; }
  .heading { margin-bottom: 12px; }
  .workspace { grid-template-columns: 100%; gap: 12px; }
  .purchase {
    position: fixed;
    z-index: 12;
    inset: auto 0 0;
    background: var(--card-bg);
    border-top: 1px solid var(--border-color);
    justify-content: space-between;
    padding: 12px 4% calc(12px + env(safe-area-inset-bottom));
    strong { font-size: 19px; }
    button { padding-inline: 14px; font-size: 14px; }
  }
  aside, .stage { padding: 12px; }
  .stage { z-index: 2; top: 82px; p { font-size: 12px; } }
  .canvas { width: min(83%, 34dvh); margin-block: 16px; }
  .presets { flex-wrap: wrap; button { padding-inline: 4px; font-size: 12px; } }
  aside :deep(input), aside :deep(textarea) { scroll-margin-block: 50dvh 100px; }
}
@media (max-width: 840px) { .stage { top: 69px; } }
@media (max-height: 610px) { .stage { position: static; } }
</style>
