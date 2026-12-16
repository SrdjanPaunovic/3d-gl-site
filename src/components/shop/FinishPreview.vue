<template>
  <img :src="photo" :alt="alt" loading="lazy" decoding="async">
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { productPhoto } from '@/utils/productPhoto'
import type { SelectedVariants } from '@/types'
import { finishPhoto } from '@/utils/finish'

const props = defineProps<{
  src: string
  alt: string
  variants: SelectedVariants
}>()

const photo = computed(() => productPhoto(finishPhoto(props.src, props.variants)))
</script>
