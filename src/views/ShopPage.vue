<template>
  <main class="wrap">
    <div class="page-header">
      <div class="eyebrow">3D Gadgets Lab</div>
      <h1>{{ t('shop.title') }}</h1>
    </div>
    <Catalog/>
  </main>
</template>

<script setup lang="ts">
import Catalog from '@/components/shop/Catalog.vue'
import { useI18n } from '@/i18n'
const { t } = useI18n()
</script>

<style scoped>
main { padding-bottom: 70px; }
</style>
