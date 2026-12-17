<template>
  <div v-if="cart.hasSigns" role="status">
    <p v-if="cart.quoting">{{ sr ? 'Provera cene natpisa…' : 'Checking sign prices…' }}</p>
    <template v-else-if="cart.quoteFailed">
      <p>{{ sr ? 'Provera cene nije uspela.' : 'Could not confirm sign prices.' }}</p>
      <button type="button" class="btn btn-secondary" @click="cart.refreshSignPrices()">
        {{ sr ? 'Pokušaj ponovo' : 'Retry' }}
      </button>
    </template>
    <p v-else-if="cart.priceChanged">
      {{ sr ? 'Cena natpisa je ažurirana. Proveri ukupan iznos.' : 'Sign pricing changed. Please review the new total.' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useI18n } from '@/i18n'

const cart = useCartStore()
const { language } = useI18n()
const sr = computed(() => language.value === 'sr')
cart.refreshSignPrices()
</script>

<style scoped>
p { color: var(--warning-color); font-size: .9rem; margin: 10px 0; }
</style>
