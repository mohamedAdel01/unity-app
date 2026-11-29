<template>
  <div class="home-page-container">
    <HomeDashboardView v-if="showPatientHome" />
    <OnboardingScreen v-else-if="!authStore.isAuthenticated" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useOnboarding } from '../composables/useOnboarding';
import HomeDashboardView from '../components/home/HomeDashboardView.vue';
import OnboardingScreen from '../components/onboarding/OnboardingScreen.vue';

const router = useRouter();
const authStore = useAuthStore();
const { isOnboardingCompleted, initOnboarding } = useOnboarding();

authStore.initAuth();
initOnboarding();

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
  if (authStore.isAdmin || authStore.isReceptionist) return false;
  return authStore.isAuthenticated || isOnboardingCompleted.value;
});

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.home-page-container {
  width: 100%;
  display: flex;
  flex-direction: column;
}
</style>
