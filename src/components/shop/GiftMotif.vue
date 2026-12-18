<template>
  <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
    <g v-if="kind === 'house'" stroke="currentColor" stroke-width="7" stroke-linejoin="round">
      <path fill="none" d="M5 43 49 5 95 43Z M13 43V94H87V43 M75 26V8H82V32"/>
      <path stroke="none" fill-rule="evenodd" d="M35 94V70a15 15 0 0 1 30 0V94ZM54 78a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0"/>
    </g>
    <path v-else-if="kind === 'heart'" d="M50 94C42 89 3 59 3 34 3 6 34-2 50 19 66-2 97 6 97 34 97 59 58 89 50 94"/>
    <path v-else-if="kind === 'star'" d="M45 8Q50-1 55 8L67 32 93 36Q102 38 95 45L76 64 80 90Q81 99 73 95L50 83 27 95Q19 99 20 90L24 64 5 45Q-2 38 7 36L33 32Z"/>
    <g v-else-if="kind === 'flower'">
      <ellipse v-for="i in 8" :key="i" cx="50" cy="19" rx="11" ry="17" :transform="`rotate(${i * 45} 50 50)`"/>
      <circle cx="50" cy="50" r="10"/>
    </g>
    <g v-else-if="kind === 'gift'">
      <path d="M6 33H44V51H6ZM56 33H94V51H56ZM12 57H44V94H12ZM56 57H88V94H56Z"/>
      <path d="M50 31C2 31 18-14 40 12L50 31 60 12C82-14 98 31 50 31Z" fill="none" stroke="currentColor" stroke-width="7"/>
    </g>
    <path v-else-if="kind === 'sparkle'" d="M44 8Q50-5 56 8C64 33 68 36 91 44Q104 50 91 56C68 64 64 67 56 92Q50 105 44 92C36 67 32 64 9 56Q-4 50 9 44C32 36 36 33 44 8"/>
    <g v-else>
      <path d="M3 53Q14 46 25 50M32 54Q50 44 71 51M86 45Q91 52 97 52" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>
      <circle cx="79" cy="52" r="3"/>
    </g>
  </svg>
</template>

<script setup lang="ts">
import type { GiftKind } from '@/utils/giftDesign'
defineProps<{ kind: GiftKind }>()
</script>
