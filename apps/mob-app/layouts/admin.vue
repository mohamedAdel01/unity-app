<template>
  <AppMobileShell>
    <slot />
  </AppMobileShell>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import AppMobileShell from '../components/layout/AppMobileShell.vue';

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const { t } = useI18n();
useSeoMeta({
  title: `${t('Admin Portal')} | ${t('Unity Specialized Clinics')}`,
  robots: 'noindex, nofollow',
});
</script>

