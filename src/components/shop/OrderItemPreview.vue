<template>
  <div v-if="gift" class="gift-thumbnail">
    <GiftPreview :design="gift" :sr="language === 'sr'" />
  </div>
  <FinishPreview v-else :src="cartPreview(item)" :alt="item.name" :variants="item.variants" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderItem } from '@/types'
import { useI18n } from '@/i18n'
import { cartPreview } from '@/utils/studio'
import { validateGiftDesign } from '@/utils/giftDesign'
import FinishPreview from './FinishPreview.vue'
import GiftPreview from './GiftPreview.vue'

const props = defineProps<{ item: OrderItem }>()
const { language } = useI18n()
const gift = computed(() => validateGiftDesign(props.item.giftDesign) ? props.item.giftDesign : null)
</script>

<style scoped>
.gift-thumbnail {
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
</style>
