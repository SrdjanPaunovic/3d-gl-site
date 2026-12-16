<template>
  <main>
    <section class="hero wrap">
      <div class="intro">
        <div class="eyebrow">{{ sr ? '3D štampa' : '3D printing' }} &nbsp; / &nbsp; Novi Sad</div>
        <h1>3D Gadgets<br><em>Lab</em></h1>
        <p>{{ t('hero.description') }}.</p>
        <div class="buttons">
          <RouterLink class="btn btn-primary" to="/shop">
            <ShoppingBag :size="19"/>{{ sr ? 'Pogledaj prodavnicu' : 'Shop now' }}
          </RouterLink>
          <RouterLink to="/#featured">{{ sr ? 'Istraži' : 'Explore' }} <ArrowDown :size="18"/></RouterLink>
        </div>
      </div>
      <div class="preview">
        <img :src="dragon" :srcset="dragonSmall + ' 768w, ' + dragon + ' 1536w'"
          sizes="(max-width: 760px) 100vw, 60vw" fetchpriority="high" width="1536" height="1024"
          :alt="sr ? 'Model zglobnog zmaja' : 'Articulated dragon model'"
          :style="{ filter: colors[chosen].filter }">
        <div class="colors" role="group" :aria-label="sr ? 'Pregled boje' : 'Color preview'">
          <span>{{ sr ? 'Isprobaj boju' : 'Preview color' }}</span>
          <button v-for="(color, i) in colors" :key="color.hex" :aria-pressed="chosen === i"
            :title="sr ? color.sr : color.en" :style="{ '--swatch': color.hex }" @click="chosen = i"/>
        </div>
      </div>
    </section>
    <section class="benefits">
      <div class="wrap">
        <div v-for="feature in features" :key="feature.title" class="feature">
          <component :is="feature.icon" :size="34" :stroke-width="1.6"/>
          <div><h3>{{ feature.title }}</h3><p>{{ feature.text }}</p></div>
        </div>
      </div>
    </section>
    <section id="featured" class="wrap collection">
      <div class="heading">
        <h2>{{ sr ? 'Novi proizvodi' : 'Latest products' }}</h2>
        <RouterLink to="/shop">{{ sr ? 'Pogledaj sve' : 'View all' }} <ArrowRight :size="18"/></RouterLink>
      </div>
      <Catalog :limit="4" @ready="alignFaq"/>
    </section>
    <section id="faq" ref="faq" class="wrap faq">
      <h2>{{ t('nav.faq') }}</h2>
      <div>
        <details v-for="[question, answer] in questions" :key="question">
          <summary>{{ question }}<Plus :size="20"/></summary>
          <p>{{ answer }}</p>
        </details>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, defineAsyncComponent } from 'vue'
import { ShoppingBag, ArrowDown, ArrowRight, Layers, Truck, Palette, Plus } from '@lucide/vue'
import { useRoute } from 'vue-router'
import { useI18n } from '@/i18n'
import { productPhoto } from '@/utils/productPhoto'

const dragon = productPhoto('/dragon.webp')
const dragonSmall = productPhoto('/dragon-small.webp')

const Catalog = defineAsyncComponent(() => import('@/components/shop/Catalog.vue'))
const { t, language } = useI18n()
const sr = computed(() => language.value === 'sr')
const faq = ref<HTMLElement>()
const route = useRoute()

// The product grid above the FAQ can grow after the router scrolls.
function alignFaq() {
  if (route.hash === '#faq') faq.value?.scrollIntoView()
}

const chosen = ref(0)
const colors = [
  { sr: 'Plava', en: 'Blue', hex: '#479cff', filter: 'hue-rotate(189deg) saturate(.62) brightness(1.1)' },
  { sr: 'Ljubičasta', en: 'Purple', hex: '#ad79ff', filter: 'hue-rotate(246deg) saturate(.8)' },
  { sr: 'Narandžasta', en: 'Orange', hex: '#ff681f', filter: 'none' },
  { sr: 'Zelena', en: 'Green', hex: '#9fe665', filter: 'hue-rotate(80deg) saturate(.8)' },
  { sr: 'Srebrna', en: 'Silver', hex: '#e1e1df', filter: 'grayscale(1) brightness(1.5)' }
]
const features = computed(() => [
  { icon: Layers, title: sr.value ? 'Precizna štampa' : 'Precision printing', text: sr.value ? 'Preciznost do 0,1 mm' : 'Precision down to 0.1 mm' },
  { icon: Palette, title: sr.value ? 'Izbor boja' : 'Choice of colors', text: sr.value ? 'Boje po vašem ukusu' : 'Find a shade that suits you' },
  { icon: Truck, title: sr.value ? 'Brza dostava' : 'Fast delivery', text: sr.value ? 'Za 3–5 radnih dana' : 'In 3–5 business days' }
])
const questions = computed(() => sr.value ? [
  ['Kako biram boju?', 'Dostupne boje su prikazane uz svaki proizvod koji ima više opcija. Izaberite boju pre dodavanja u korpu.'],
  ['Koliko košta dostava?', 'Dostava je 450 RSD. Za porudžbine od 6.000 RSD i više dostava je besplatna.'],
  ['Kako mogu da platim?', t('checkout.cashOnDeliveryDesc')]
] : [
  ['How do I choose a color?', 'Products with color options show the available shades. Select one before adding the item to your cart.'],
  ['How much is shipping?', 'Shipping costs 450 RSD and is free on orders of 6,000 RSD or more.'],
  ['How do I pay?', t('checkout.cashOnDeliveryDesc')]
])
</script>

<style scoped lang="scss">
.hero {
  display: grid;
  grid-template-columns: 43% 57%;
  align-items: center;
  padding-block: clamp(52px,5vw,84px);
}
.intro { z-index: 1; }
h1 {
  font-size: clamp(53px,7.65vw,118px);
  font-weight: 700;
  letter-spacing: -.067em;
  line-height: .96;
  white-space: nowrap;
  margin: 25px 0;
}
em {
  font-style: normal;
  color: transparent;
  background: var(--brand-gradient);
  background-clip: text;
}
p { color: var(--muted-color); }
.intro p { max-width: 21em; text-wrap: balance; font-size: clamp(17px,1.42vw,22px); line-height: 1.5; }
.buttons, .buttons a, .heading a, .colors { display: flex; align-items: center; gap: 10px; }
.buttons { gap: 32px; margin-top: 34px; }
.buttons .btn { padding: 16px 25px; border-radius: 30px; }
.buttons a:last-child { color: white; font-weight: 550; }
.buttons a:last-child:hover { color: var(--primary-color); }
.preview { position: relative; width: 107%; margin-left: -4%; }
.preview img {
  display: block;
  width: 100%;
  height: auto;
  mask-image: radial-gradient(ellipse 75% 70%, black 70%, transparent 103%), linear-gradient(to right, transparent, black 8%, black 95%, transparent), linear-gradient(transparent, black 5%, black 91%, transparent);
  mask-composite: intersect, intersect;
}
.colors {
  position: absolute;
  bottom: -32px;
  right: 4%;
  gap: 2px;
  span { color: #c5c5c5; font-size: 13px; margin-right: 12px; }
  button {
    cursor: pointer;
    background: transparent;
    width: 35px;
    height: 42px;
    border: none;
    display: grid;
    place-items: center;
    &::after { content: ''; background: var(--swatch); width: 21px; height: 21px; border-radius: 50%; }
    &[aria-pressed=true]::after, &:hover::after { outline: 1.5px solid white; outline-offset: 4px; }
  }
}
.benefits {
  background: var(--card-bg);
  border-block: 1px solid var(--border-color);
  .wrap { display: grid; grid-template-columns: repeat(3, 1fr); padding-block: 30px; }
}
.feature {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  & + & { border-left: 1px solid #323335; }
  svg { color: var(--primary-color); }
  &:nth-child(2) svg { color: #b18bf7; }
  &:nth-child(3) svg { color: var(--accent-color); }
  h3 { font-size: 18px; margin-bottom: 4px; }
  p { font-size: 15px; }
}
.collection, .faq { padding-block: clamp(44px,5vw,80px); }
.heading, summary { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.heading { margin-bottom: 30px; }
.heading a { font-weight: 600; }
h2 { font-size: clamp(27px,3.4vw,52px); letter-spacing: -.055em; margin: 0; }
.faq { border-top: 1px solid var(--border-color); display: grid; grid-template-columns: 40% 1fr; }
details { border-bottom: 1px solid var(--border-color); padding-block: 18px; }
summary { font-size: 19px; font-weight: 600; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
details[open] svg { transform: rotate(45deg); color: var(--primary-color); }
details p { padding-top: 12px; }
@media(max-width: 980px) {
  .buttons { gap: 16px; font-size: 14px; }
  .buttons .btn { padding: 14px 18px; font-size: 14px; }
  .feature { gap: 12px; }
}
@media(max-width: 760px) {
  .hero { display: flex; flex-direction: column; padding-block: 38px 18px; }
  .intro { width: 100%; text-align: center; }
  .eyebrow, .buttons, .colors { justify-content: center; }
  h1 { margin: 16px 0; font-size: min(12vw,78px); }
  br { display: none; }
  em { margin-left: .18em; }
  .intro p { margin: auto; max-width: 21em; }
  .buttons { margin-top: 22px; gap: 22px; }
  .preview { width: 106%; max-width: 520px; margin: 26px 0 0; }
  .colors { position: static; margin-top: 5px; }
  .benefits .wrap { padding-block: 22px; width: 100%; }
  .feature { text-align: center; flex-direction: column; gap: 8px; padding: 0 6px; justify-content: start; }
  .feature svg { width: 25px; height: 25px; }
  .feature h3 { font-size: 14px; margin: 0; }
  .feature p { display: none; }
  .heading a { font-size: 13px; gap: 4px; }
  .faq { display: block; }
}
@media(max-width: 355px) {
  .buttons { gap: 12px; }
  .buttons .btn { padding-inline: 12px; }
  .feature h3 { font-size: 12px; }
}
</style>
