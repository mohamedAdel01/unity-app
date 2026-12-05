<template>
  <div class="profile-page">
    <ProfileTopHeader :user="user" />
    <ProfileHeroCard :user="user" @edit="onEditProfile" />
    <ProfileReferralCard v-if="!authStore.isReceptionist && !authStore.isAdmin" :user="user" />
    <ProfileMenuSection />
    <ProfileThemeSelector />
    <ProfileLanguageSelector />
    <ProfileFooterInfo />
    <ProfileEditModal 
      v-model="isEditModalOpen"
      :is-open="isEditModalOpen" 
      :user="user" 
      @close="isEditModalOpen = false" 
      @updated="onProfileUpdated" 
    />
    <!-- Generous bottom clearance spacer ensuring content completely clears floating navbar -->
    <div class="page-bottom-spacer" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed } from 'vue';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useAuthStore } from '@shared/stores/auth';
import ProfileTopHeader from '@shared/components/profile/ProfileTopHeader.vue';
import ProfileHeroCard from '@shared/components/profile/ProfileHeroCard.vue';
import ProfileReferralCard from '@shared/components/profile/ProfileReferralCard.vue';
import ProfileMenuSection from '@shared/components/profile/ProfileMenuSection.vue';
import ProfileThemeSelector from '@shared/components/profile/ProfileThemeSelector.vue';
import ProfileLanguageSelector from '@shared/components/profile/ProfileLanguageSelector.vue';
import ProfileFooterInfo from '@shared/components/profile/ProfileFooterInfo.vue';
import ProfileEditModal from '@shared/components/profile/ProfileEditModal.vue';

definePageMeta({
  middleware: ['auth'],
});

const api = useUnityApi();
const authStore = useAuthStore();

// 2. Data (refs, reactive state)
const isEditModalOpen = ref(false);

// 3. Computed (computed properties)
const user = computed(() => api.currentUser.value);

// 4. Methods (functions, handlers)
const onEditProfile = () => {
  isEditModalOpen.value = true;
};

const onProfileUpdated = (_updatedUser: any) => {
  isEditModalOpen.value = false;
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
const { t } = useI18n();
useSeoMeta({
  title: `${t('My Profile')} | ${t('Unity Specialized Clinics')}`,
  robots: 'noindex, nofollow',
});
</script>

<style scoped lang="scss">
.profile-page {
  padding: 14px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
