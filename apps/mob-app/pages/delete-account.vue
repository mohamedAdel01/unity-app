<template>
  <DeleteAccountForm />
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import DeleteAccountForm from '@shared/components/compliance/DeleteAccountForm.vue';

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const { t } = useI18n();
const config = useRuntimeConfig();
const siteUrl = (config.public?.SITE_URL as string) || 'https://unity-clinics.cyou';
useSeoMeta({
  title: `${t('Delete Account')} | ${t('Unity Specialized Clinics')}`,
  robots: 'index, follow',
});
useHead({
  link: [{ rel: 'canonical', href: `${siteUrl}/delete-account` }],
});
</script>
