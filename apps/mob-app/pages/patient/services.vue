<template>
  <div class="services-page">
    <ServicesHeader />
    <ServicesCatalog />
    <!-- Generous bottom clearance spacer ensuring content completely clears floating navbar -->
    <div class="page-bottom-spacer" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { useI18n } from '@shared/composables/useI18n';
import ServicesHeader from '@shared/components/services/ServicesHeader.vue';
import ServicesCatalog from '@shared/components/services/ServicesCatalog.vue';

const { t } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const config = useRuntimeConfig();
const siteUrl = (config.public?.SITE_URL as string) || 'https://unity-clinics.cyou';
const servicesTitle = `${t('Medical Services')} | ${t('Unity Specialized Clinics')}`;
const servicesDesc = t('Browse clinics, senior doctors, lab tests, radiology, and special medical offers at Unity Clinics.');

useSeoMeta({
  title: servicesTitle,
  description: servicesDesc,
  ogTitle: servicesTitle,
  ogDescription: servicesDesc,
  twitterTitle: servicesTitle,
  twitterDescription: servicesDesc,
  robots: 'index, follow',
});

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl}/patient/services` }],
});
</script>

<style scoped lang="scss">
.services-page {
  padding: 16px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
