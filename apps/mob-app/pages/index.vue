<template>
  <div class="home-page-container">
    <HomeDashboardView v-if="showPatientHome" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import { useAuthStore } from '@shared/stores/auth';
import HomeDashboardView from '@shared/components/home/HomeDashboardView.vue';

const router = useRouter();
const { t } = useI18n();
const authStore = useAuthStore();

authStore.initAuth();

if (authStore.isAuthenticated) {
  if (authStore.isAdmin) {
    router.replace('/admin');
  } else if (authStore.isReceptionist) {
    router.replace('/admin/appointments');
  }
}

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const showPatientHome = computed(() => {
  return !authStore.isAdmin && !authStore.isReceptionist;
});

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const config = useRuntimeConfig();
const siteUrl = (config.public?.SITE_URL as string) || 'https://unity-clinics.cyou';
const homeTitle = `${t('Home')} | ${t('Unity Specialized Clinics')}`;
const homeDescription = t('Book in-clinic visits, home visits, online consultations, and lab tests at Unity Specialized Clinics.');

useSeoMeta({
  title: homeTitle,
  description: homeDescription,
  ogTitle: homeTitle,
  ogDescription: homeDescription,
  twitterTitle: homeTitle,
  twitterDescription: homeDescription,
  robots: 'index, follow',
});

useHead({
  link: [{ rel: 'canonical', href: siteUrl }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'MedicalClinic',
        name: 'Unity Specialized Clinics — عيادات يونيتي التخصصية',
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        medicalSpecialty: 'Multi-Specialty',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Nasr City',
          addressRegion: 'Cairo',
          addressCountry: 'EG',
        },
      }),
    },
  ],
});
</script>

<style scoped lang="scss">
.home-page-container {
  width: 100%;
  display: flex;
  flex-direction: column;
}
</style>
