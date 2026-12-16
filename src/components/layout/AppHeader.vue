<template>
  <header @keydown.esc="open = false">
    <div class="wrap bar">
      <RouterLink to="/" class="brand" @click="open = false"><img src="/mark.svg" width="48" height="48" alt=""><span><strong>3D</strong> Gadgets <span class="lab">Lab</span></span></RouterLink>
      <nav id="main-menu" @click="open = false" :class="{ open }">
        <RouterLink to="/" :class="{ active: route.path === '/' && !route.hash }">{{ t('nav.home') }}</RouterLink>
        <RouterLink to="/shop" :class="{ active: route.path === '/shop' }">{{ t('nav.shop') }}</RouterLink>
        <RouterLink to="/#faq" :class="{ active: route.hash === '#faq' }">{{ t('nav.faq') }}</RouterLink>
      </nav>
      <div class="actions">
        <label>
          <Globe :size="17" />
          <select :aria-label="language === 'sr' ? 'Jezik' : 'Language'" :value="language"
            @change="setLanguage(($event.target as HTMLSelectElement).value)">
            <option value="sr">SR</option>
            <option value="en">EN</option>
          </select>
          <ChevronDown :size="14" />
        </label>
        <RouterLink class="bag" to="/cart" :aria-label="t('nav.cart') + ' ' + cart.count">
          <ShoppingBag :size="19" /><span>{{ t('nav.cart') }}</span><b>{{ cart.count }}</b>
        </RouterLink>
        <button class="toggle" aria-controls="main-menu" :aria-expanded="open" :aria-label="language === 'sr' ? 'Meni' : 'Menu'" @click="open = !open">
          <X v-if="open"/><Menu v-else/>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown, Globe, Menu, ShoppingBag, X } from '@lucide/vue'
import { useCartStore } from '@/stores/cart'
import { useI18n } from '@/i18n'

const route = useRoute()
const cart = useCartStore()
const { t, language, setLanguage } = useI18n()
const open = ref(false)
watch(() => route.fullPath, () => open.value = false)
</script>

<style scoped lang="scss">
header {
  position: sticky;
  top: 0;
  background: #080e1cf7;
  z-index: 50;
  border-bottom: 1px solid var(--border-color);
}
.bar, nav, .actions, label, .bag, .toggle { display: flex; align-items: center; }
.bar { height: 80px; justify-content: space-between; }
nav { gap: clamp(22px,3vw,50px); }
nav a {
  color: #bdbec1;
  font-size: 15px;
  font-weight: 550;
  position: relative;
  padding: 12px 0;
  &:hover, &.active { color: white; }
  &.active::after {
    content: '';
    position: absolute;
    inset: auto 0 4px;
    height: 2px;
    background: var(--brand-gradient);
  }
}
.actions { gap: 26px; }
label { position: relative; gap: 6px; }
select {
  cursor: pointer;
  appearance: none;
  background: transparent;
  border: none;
  color: white;
  padding: 12px 20px 12px 24px;
  margin: 0 -20px 0 -23px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 600;
}
option { background: #181818; }
label svg { pointer-events: none; }
.bag {
  border-radius: 24px;
  border: 1px solid #393a3d;
  color: white;
  padding: 9px 14px;
  gap: 9px;
  font-size: 14px;
  font-weight: 600;
  &:hover { border-color: var(--primary-color); }
}
b { background: var(--accent-color); color: #101010; border-radius: 50%; min-width: 21px; line-height: 21px; text-align: center; font-size: 12px; }
.toggle { display: none; background: none; border: 0; color: white; height: 44px; }
@media(max-width: 840px) {
  .bar { height: 68px; }
  .actions { gap: 14px; }
  .toggle { display: flex; }
  nav {
    display: none;
    &.open { display: flex; }
    position: absolute;
    inset: 100% 0 auto;
    background: var(--card-bg);
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    box-shadow: 0 16px 20px #0005;
  }
  .bag { padding: 8px 0; border: 0; gap: 4px; }
  .bag span { display: none; }
}
@media(max-width: 480px) {
  label svg:first-child { display: none; }
  select { padding-left: 0; margin-left: 0; }
  .actions { gap: 10px; }
}
</style>
