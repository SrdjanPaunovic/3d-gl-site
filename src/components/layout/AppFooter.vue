<template>
  <footer>
    <div class="wrap">
      <RouterLink class="brand" to="/"><img src="/mark.svg" width="48" height="48" alt=""><span><strong>3D</strong> Gadgets <span class="lab">Lab</span></span></RouterLink>
      <small>© {{ new Date().getFullYear() }} 3D Gadgets Lab. {{ t('footer.rights') }}</small>
      <div class="links">
        <RouterLink to="/shop">{{ t('nav.shop') }}</RouterLink>
        <RouterLink to="/cart">{{ t('nav.cart') }}</RouterLink>
        <MarketingConsent />
        <a href="https://instagram.com/3d_gadgets_lab_ns" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a>
        <a href="https://facebook.com/3dgadgetslab" target="_blank" rel="noopener noreferrer" aria-label="Facebook">Facebook</a>
      </div>
    </div>
  </footer>
</template>
<script setup lang="ts">
import MarketingConsent from './MarketingConsent.vue'
import { useI18n } from '@/i18n'
const { t } = useI18n()
</script>
<style scoped>
footer { border-top: 1px solid var(--border-color); padding: 40px 0; }
.wrap, .links { display: flex; align-items: center; gap: 22px; justify-content: space-between; flex-wrap: wrap; }
small, .links a { color: var(--muted-color); }
.links a:hover { color: white; }
.links { justify-content: center; }
@media(max-width: 850px) {
  .wrap { flex-direction: column; }
  small { order: 1; }
}
</style>
