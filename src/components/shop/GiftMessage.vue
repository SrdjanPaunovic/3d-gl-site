<template>
  <span v-if="design" class="gift-message">{{ design.text }}</span>
</template>

<script setup lang="ts">
import type { GiftDesign } from '@/utils/giftDesign'

defineProps<{ design?: GiftDesign }>()
</script>

<style scoped>
.gift-message {
  display: block;
  margin-block: .25rem;
  font-size: .875rem;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
