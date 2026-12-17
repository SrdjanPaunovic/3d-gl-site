<template>
  <main class="wrap">
    <div class="page-header">
      <div class="eyebrow">3D Gadgets Lab</div>
      <h1>{{ t('shop.title') }}</h1>
    </div>
    <RouterLink to="/sign" class="sign-link">
      <Palette :size="22" />
      {{ language === 'sr' ? 'Napravi 3D ime' : 'Design a 3D name sign' }}
      <ArrowRight :size="18" />
    </RouterLink>
    <Catalog/>
  </main>
</template>

<script setup lang="ts">
import Catalog from '@/components/shop/Catalog.vue'
import { ArrowRight, Palette } from '@lucide/vue'
import { useI18n } from '@/i18n'
const { t, language } = useI18n()
</script>

<style scoped>
main { padding-bottom: 70px; }
.sign-link {
  display: flex;
  gap: 12px;
  align-items: center;
  width: fit-content;
  margin: 0 auto 32px;
  padding: 12px 22px;
  border-radius: 32px;
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  font-weight: 600;
}
.sign-link:hover { border-color: currentColor; }
</style>
