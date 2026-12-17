<template>
  <template v-if="configured">
    <button class="settings" @click="open = true">{{ sr ? 'Podešavanja kolačića' : 'Cookie settings' }}</button>
    <aside v-if="open" :aria-label="sr ? 'Oglašavanje' : 'Advertising'">
      <p>{{ sr
        ? 'Uz vašu dozvolu koristimo Meta Pixel i kolačiće za merenje i prilagođavanje oglasa na Instagramu i Facebooku. Meta dobija podatke o posetama, korpi i vrednosti porudžbine. Izbor možete promeniti u dnu stranice.'
        : 'With your permission we use Meta Pixel and cookies to measure and personalize Instagram and Facebook ads. Meta receives information about visits, cart activity and order value. You can change your choice in the footer.' }}
        <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">{{ sr ? 'Politika privatnosti kompanije Meta' : 'Meta privacy policy' }}</a>
      </p>
      <div>
        <button class="btn btn-secondary" @click="choose(false)">{{ sr ? 'Odbij' : 'Decline' }}</button>
        <button class="btn btn-secondary" @click="choose(true)">{{ sr ? 'Prihvati' : 'Accept' }}</button>
      </div>
    </aside>
  </template>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '@/i18n'
import { chooseMarketing, configured, consent } from '@/marketing'

const { language } = useI18n()
const sr = computed(() => language.value === 'sr')
const open = ref(!consent.value)
function choose(allow: boolean) {
  open.value = false
  chooseMarketing(allow)
}
</script>

<style scoped>
.settings { background: none; color: var(--muted-color); border: none; font: inherit; cursor: pointer; }
.settings:hover { color: white; }
aside {
  position: fixed; z-index: 100; bottom: 16px; left: 16px; width: min(440px, 100% - 32px);
  padding: 20px; background: var(--card-bg); border: 1px solid var(--border-color);
  border-radius: 16px; box-shadow: 0 8px 32px #0008; max-height: 85vh; overflow: auto;
  text-align: left; font-size: 0.95rem;
}
aside div { display: flex; gap: 12px; margin-top: 12px; }
aside button { flex: 1; padding: 10px; }
</style>
