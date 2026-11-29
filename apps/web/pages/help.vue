<template>
  <SupportHeader @back="onBack" />
  <SupportEmergencyNotice />
  <SupportContactChannels @open-ticket="openTicketModal" />
  <SupportFaqSection />
  <SupportTicketModal :is-open="isTicketModalOpen" @close="isTicketModalOpen = false" />
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import SupportHeader from '@shared/components/support/SupportHeader.vue';
import SupportEmergencyNotice from '@shared/components/support/SupportEmergencyNotice.vue';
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
useHead({
  title: t('Help & Technical Support — Unity Specialized Clinics'),
});
</script>

<style scoped lang="scss">
// Page-level orchestration styles
</style>
