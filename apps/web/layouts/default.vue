<template>
  <AppMobileShell v-if="useAppShell">
    <slot />
  </AppMobileShell>

  <div v-else class="web-layout-root">
    <!-- Toast Notification Container -->
    <AppToastContainer />

    <!-- Top Web Navigation Header -->
    <WebHeader />

    <!-- Main Viewport Content -->
    <main class="web-main-content">
      <slot />
    </main>

    <!-- Global Modals (Quick Book, Quick Login, Notifications, Booking Flow) -->
    <AppGlobalModals />

    <!-- Global Web Footer -->
    <WebFooter />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useTheme } from '@shared/composables/useTheme';
import { useI18n } from '@shared/composables/useI18n';
import { useAuthStore } from '@shared/stores/auth';
import AppMobileShell from '../components/layout/AppMobileShell.vue';
import AppGlobalModals from '@shared/components/layout/AppGlobalModals.vue';
import WebHeader from '../components/web/WebHeader.vue';
import WebFooter from '../components/web/WebFooter.vue';
import AppToastContainer from '@shared/components/common/AppToastContainer.vue';

const route = useRoute();
const theme = useTheme();
const { initLocale } = useI18n();
const authStore = useAuthStore();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const useAppShell = computed(() => {
  return (
    authStore.isAuthenticated ||
    route.path.startsWith('/patient') ||
    route.path.startsWith('/auth') ||
    route.path === '/profile'
  );
});

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  theme.initTheme();
  initLocale();
  authStore.initAuth();
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-layout-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--unity-bg);
  color: var(--unity-text-main);
  font-family: 'Cairo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.web-main-content {
  flex: 1;
  width: 100%;
}
</style>
