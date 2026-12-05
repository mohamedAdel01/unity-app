<template>
  <div class="support-page">
    <SupportHeader @back="onBack" />
    <SupportContactChannels @open-ticket="openTicketModal" />
    <SupportFaqSection />
    <SupportTicketModal :is-open="isTicketModalOpen" @close="isTicketModalOpen = false" />
    <!-- Generous bottom clearance spacer ensuring content completely clears floating navbar -->
    <div class="page-bottom-spacer" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import SupportHeader from '@shared/components/support/SupportHeader.vue';
import SupportContactChannels from '@shared/components/support/SupportContactChannels.vue';
import SupportFaqSection from '@shared/components/support/SupportFaqSection.vue';
import SupportTicketModal from '@shared/components/support/SupportTicketModal.vue';

const router = useRouter();
const { t } = useI18n();

// 2. Data (refs, reactive state)
const isTicketModalOpen = ref(false);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const onBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/profile');
  }
};

const openTicketModal = () => {
  isTicketModalOpen.value = true;
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const config = useRuntimeConfig();
const siteUrl = (config.public?.SITE_URL as string) || 'https://unity-clinics.cyou';
const supportTitle = `${t('Help & Technical Support')} | ${t('Unity Specialized Clinics')}`;
const supportDesc = t('Contact Unity Specialized Clinics support team, WhatsApp, and frequently asked questions.');

useSeoMeta({
  title: supportTitle,
  description: supportDesc,
  ogTitle: supportTitle,
  ogDescription: supportDesc,
  twitterTitle: supportTitle,
  twitterDescription: supportDesc,
  robots: 'index, follow',
});

useHead({
  link: [{ rel: 'canonical', href: `${siteUrl}/patient/support` }],
});
</script>

<style scoped lang="scss">
.support-page {
  padding: 14px 16px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
</style>

