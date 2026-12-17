<template>
  <div class="shell" :class="{ 'admin-layout': isAdminRoute }">
    <AppHeader v-if="!isAdminRoute" />
    <router-view />
    <AppFooter v-if="!isAdminRoute" />
    <AppToast />
  </div>
</template>

<script setup lang="ts">
import { pageMarkup } from './seo'
import { useI18n } from './i18n'
import { computed, watch } from 'vue'
import { START_LOCATION, useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AppToast from '@/components/layout/AppToast.vue'

const route = useRoute()

const isAdminRoute = computed(() => route.path.startsWith('/admin'))

const { language } = useI18n()
const router = useRouter()
watch([router.currentRoute, language], ([current, lang]) => {
  if (current === START_LOCATION) return
  const path = current.path
  const { head } = pageMarkup(path.replace(/\/$/, '') || '/', lang)
  document.head.querySelectorAll('[data-seo]').forEach(tag => tag.remove())
  document.head.insertAdjacentHTML('beforeend', head)
}, { immediate: true })

</script>
