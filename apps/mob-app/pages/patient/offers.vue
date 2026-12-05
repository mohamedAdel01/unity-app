<template>
  <div class="offers-page">
    <OffersHeader :loading="loading" @refresh="onRefresh" />
    <OffersCatalog ref="catalogRef" />
    <!-- Generous bottom clearance spacer ensuring content completely clears floating navbar -->
    <div class="page-bottom-spacer" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import OffersHeader from '@shared/components/offers/OffersHeader.vue';
import OffersCatalog from '@shared/components/offers/OffersCatalog.vue';

const { t } = useI18n();

// 2. Data (refs, reactive state)
const catalogRef = ref<any>(null);
const loading = ref(false);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const onRefresh = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const fetchAction = catalogRef.value?.OFFERS ? catalogRef.value.OFFERS(1) : Promise.resolve();
    const minAnimationDelay = new Promise((resolve) => setTimeout(resolve, 600));
    await Promise.all([fetchAction, minAnimationDelay]);
  } catch (err) {
    // Graceful recovery
  } finally {
    loading.value = false;
  }
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const config = useRuntimeConfig();
const siteUrl = (config.public?.SITE_URL as string) || 'https://unity-clinics.cyou';
const offersTitle = `${t('Special Offers')} | ${t('Unity Specialized Clinics')}`;
const offersDesc = t('Explore exclusive medical packages and seasonal offers at Unity Specialized Clinics.');

useSeoMeta({
  title: offersTitle,
  description: offersDesc,
  ogTitle: offersTitle,
  ogDescription: offersDesc,
  twitterTitle: offersTitle,
  twitterDescription: offersDesc,
  robots: 'index, follow',
});

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl}/patient/offers` }],
});
</script>

<style scoped lang="scss">
.offers-page {
  padding: 16px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}
</style>
