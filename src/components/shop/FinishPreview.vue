<template>
  <div v-if="sample" class="card-sample" role="img" :aria-label="alt">
    <GiftPreview :design="sample" :money="src.startsWith('/in-use/')" />
  </div>
  <img v-else :src="photo" :alt="alt" loading="lazy" decoding="async">
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { template } from '@/utils/giftDesign'
import { productPhoto } from '@/utils/productPhoto'
import type { SelectedVariants } from '@/types'
import { finishPhoto } from '@/utils/finish'

const props = defineProps<{
  src: string
  alt: string
  variants: SelectedVariants
}>()

const GiftPreview = defineAsyncComponent(() => import('./GiftPreview.vue'))
// Photos only exist for the original three finishes with cream lettering.
const sample = computed(() => {
  if (!/^\/(studio\/card|in-use\/gift)(-small)?\.webp$/.test(props.src)) return
  const card = props.variants['Boja kartice']
  const text = props.variants['Boja teksta']
  if (!card?.colorHex || !text?.colorHex) return
  if (['Dark Brown', 'White', 'Red'].includes(card.value) && text.value === 'Krem') return
  return { ...template(0, true), background: card.colorHex, ink: text.colorHex }
})
const photo = computed(() => productPhoto(finishPhoto(props.src, props.variants)))
</script>

<style scoped>
.card-sample {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: #d3d4da;
}
.card-sample :deep(.gift-preview) {
  width: 86%;
  max-height: 90%;
  filter: drop-shadow(0 3px 4px #0003);
}
</style>
