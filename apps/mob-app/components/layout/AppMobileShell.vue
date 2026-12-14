<template>
  <div class="web-viewport-wrapper" :class="{ 'is-native': isNativePlatform }">
    <div class="desktop-screen-frame" :class="{ 'is-native': isNativePlatform }">
      <div class="mobile-device-shell" :class="{ 'is-native': isNativePlatform }">
        <!-- Ambient Organic Background Shapes -->
        <div class="ambient-bg-shapes" aria-hidden="true">
          <span class="bg-blob blob-top-start"></span>
          <span class="bg-blob blob-top-end"></span>
          <span class="bg-blob blob-mid-accent"></span>
          <span class="bg-blob blob-bottom-soft"></span>
        </div>

        <ClientOnly>
          <!-- Global Mobile Floating Toast Notification Container -->
          <AppToastContainer />

          <!-- Top Android PWA Install Banner (Web Browser Only) -->
          <AppPwaInstallBanner />
        </ClientOnly>

        <!-- Main Page Scrollable Viewport -->
        <main
          ref="viewportRef"
          class="mobile-content-viewport"
          :class="{ 'no-bottom-nav': hideBottomNav }"
          @touchstart.passive="onViewportTouchStart"
          @touchmove.passive="onViewportTouchMove"
          @touchend.passive="releaseOverscroll"
          @touchcancel.passive="releaseOverscroll"
        >
          <div class="viewport-bounce-inner" :style="bounceStyle">
            <slot />
            <!-- Global Bottom Spacing Sentinel to guarantee content clears the floating navbar -->
            <div v-if="!hideBottomNav" class="mobile-bottom-nav-spacer" aria-hidden="true" />
          </div>
        </main>

        <ClientOnly>
          <!-- Floating Home Actions (WhatsApp & About Us) -->
          <HomeFloatingActions v-if="!isAuthRoute && !showAdminNav && isHomeRoute" :hide-buttons="hideBottomNav" />

          <!-- Floating AI Patient Chatbot Assistant -->
          <PatientChatbotWidget
            v-if="!isAuthRoute && !showAdminNav && !authStore.isReceptionist && !authStore.isAdmin"
            :hide-button="hideBottomNav"
          />

          <!-- Bottom Navigation Bar (Admin vs Patient) - Automatically hidden when any modal is open -->
          <AdminBottomNavBar v-if="!hideBottomNav && showAdminNav" />
          <BottomNavBar v-else-if="!hideBottomNav" />

          <!-- Global Modals (Quick Book, Notifications, Booking Checkout) -->
          <AppGlobalModals v-if="!authStore.isReceptionist && !authStore.isAdmin" />
        </ClientOnly>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { Capacitor } from '@capacitor/core';
import { useTheme } from '@shared/composables/useTheme';
import { useI18n } from '@shared/composables/useI18n';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useModalState } from '@shared/composables/useModalState';
import { useAppBackButton } from '@shared/composables/useAppBackButton';
import BottomNavBar from '@shared/components/layout/BottomNavBar.vue';
import HomeFloatingActions from '@shared/components/home/HomeFloatingActions.vue';
import PatientChatbotWidget from '@shared/components/common/PatientChatbotWidget.vue';
import AdminBottomNavBar from './AdminBottomNavBar.vue';
import AppGlobalModals from '@shared/components/layout/AppGlobalModals.vue';
import AppToastContainer from '@shared/components/common/AppToastContainer.vue';
import AppPwaInstallBanner from './AppPwaInstallBanner.vue';

const route = useRoute();

const theme = useTheme();

const authStore = useAuthStore();

const bookingModal = useBookingModal();

const { isAnyModalOpen, initModalObserver, destroyModalObserver } = useModalState();

const { initBackButtonHandler, destroyBackButtonHandler } = useAppBackButton();

const { initLocale } = useI18n();

// 2. Data (refs, reactive state)
const viewportRef = ref<HTMLElement | null>(null);
const edgeCompress = ref(0); // 0 to 0.035
const edgeAnchor = ref<'top' | 'bottom'>('top');
const isReleasing = ref(false);
let touchStartY = 0;
let releaseTimer: ReturnType<typeof setTimeout> | null = null;

const isNativePlatform = computed(() => {
  return Capacitor.isNativePlatform();
});

// 3. Computed (computed properties)
const isAuthRoute = computed(() => {
  return route.path.startsWith('/auth');
});

const isAdminRoute = computed(() => {
  return route.path.startsWith('/admin');
});

const showAdminNav = computed(() => {
  if (authStore.isAdmin || authStore.isReceptionist) return true;
  return isAdminRoute.value;
});

const isHomeRoute = computed(() => {
  return route.path === '/' || route.path === '/patient';
});

const hideBottomNav = computed(() => {
  return (
    isAuthRoute.value ||
    isAnyModalOpen.value ||
    bookingModal.isQuickBookOpen.value ||
    bookingModal.isBookingFlowOpen.value ||
    bookingModal.isNotificationOpen.value
  );
});

const bounceStyle = computed(() => {
  if (edgeCompress.value === 0 && !isReleasing.value) {
    return {};
  }
  const scaleY = Math.max(0.965, 1 - edgeCompress.value);
  return {
    transformOrigin: edgeAnchor.value === 'top' ? 'top center' : 'bottom center',
    transform: edgeCompress.value === 0 ? 'scaleY(1)' : `scaleY(${scaleY.toFixed(4)})`,
    transition: isReleasing.value
      ? 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none',
  };
});

// 4. Methods (functions, handlers)
const onViewportTouchStart = (e: TouchEvent) => {
  if (isAnyModalOpen.value || e.touches.length !== 1) return;
  if (releaseTimer) clearTimeout(releaseTimer);
  touchStartY = e.touches[0].clientY;
  isReleasing.value = false;
};

const onViewportTouchMove = (e: TouchEvent) => {
  const el = viewportRef.value;
  if (!el || isAnyModalOpen.value || e.touches.length !== 1) return;

  const deltaY = e.touches[0].clientY - touchStartY;
  const atTop = el.scrollTop <= 1;
  const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;

  if (atBottom && deltaY < -4) {
    // Pushing up at the bottom -> anchor top so items compress upward, then relax down on release
    edgeAnchor.value = 'top';
    isReleasing.value = false;
    const ratio = 0.035 * (1 - Math.exp(-Math.abs(deltaY) / 220));
    edgeCompress.value = ratio;
  } else if (atTop && deltaY > 4) {
    // Pulling down at the top -> anchor bottom so items compress downward, then relax up on release
    edgeAnchor.value = 'bottom';
    isReleasing.value = false;
    const ratio = 0.035 * (1 - Math.exp(-Math.abs(deltaY) / 220));
    edgeCompress.value = ratio;
  } else if (edgeCompress.value > 0) {
    edgeCompress.value = 0;
  }
};

const releaseOverscroll = () => {
  if (edgeCompress.value === 0) return;
  isReleasing.value = true;
  edgeCompress.value = 0;
  if (releaseTimer) clearTimeout(releaseTimer);
  releaseTimer = setTimeout(() => {
    isReleasing.value = false;
  }, 360);
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  theme.initTheme();
  initLocale();
  authStore.initAuth();
  initModalObserver();
  initBackButtonHandler();
});

onUnmounted(() => {
  if (releaseTimer) clearTimeout(releaseTimer);
  destroyModalObserver();
  destroyBackButtonHandler();
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-viewport-wrapper {
  width: 100%;
  height: 100dvh;
  max-height: 100dvh;
  background-color: var(--unity-bg);
  display: flex;
  align-items: stretch;
  justify-content: center;
  padding: 0;
  overflow: hidden;

  &.is-native {
    padding: 0;
    height: 100dvh;
    max-height: 100dvh;
    background-color: var(--unity-bg);
  }
}

.desktop-screen-frame {
  width: 100%;
  max-width: 100%;
  height: 100%;
  min-height: 100%;
  display: flex;
  justify-content: center;

  &.is-native {
    max-width: 100%;
    max-height: 100%;
  }
}

.mobile-device-shell {
  width: 100%;
  height: 100%;
  background: var(--unity-bg);
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 0;
  border: none;
  box-shadow: none;

  &.is-native {
    border-radius: 0;
    border: none;
    box-shadow: none;
  }
}

.ambient-bg-shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;

  .bg-blob {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
  }

  .blob-top-end {
    width: 240px;
    height: 240px;
    top: -110px;
    inset-inline-end: -60px;
    background: radial-gradient(circle, rgba(var(--unity-primary-rgb), 0.12) 0%, rgba(var(--unity-accent-rgb), 0.05) 65%, transparent 100%);
  }

  .blob-top-start {
    width: 170px;
    height: 170px;
    top: -75px;
    inset-inline-end: 75px;
    background: rgba(var(--unity-accent-rgb), 0.08);
  }

  .blob-mid-accent {
    width: 220px;
    height: 220px;
    top: 38%;
    inset-inline-start: -110px;
    background: radial-gradient(circle, rgba(var(--unity-primary-rgb), 0.07) 0%, transparent 72%);
  }

  .blob-bottom-soft {
    width: 260px;
    height: 260px;
    bottom: -90px;
    inset-inline-end: -90px;
    background: radial-gradient(circle, rgba(var(--unity-accent-rgb), 0.08) 0%, transparent 72%);
  }
}

.mobile-content-viewport {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  background: transparent;
  scroll-behavior: smooth;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;

  .viewport-bounce-inner {
    width: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    will-change: transform;
  }
  padding-top: max(20px, env(safe-area-inset-top, 20px));
  padding-bottom: 0;

  // On tablets & wide viewports, provide balanced horizontal padding
  @media (min-width: 600px) {
    padding-left: max(24px, env(safe-area-inset-left, 24px));
    padding-right: max(24px, env(safe-area-inset-right, 24px));
  }

  // Tablet & Desktop layout: Content is nicely centered and proportioned
  & > * {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;

    @media (min-width: 600px) {
      max-width: 860px;
      margin-left: auto;
      margin-right: auto;
    }

    @media (min-width: 1024px) {
      max-width: 960px;
    }
  }

  &.is-onboarding {
    padding-top: 0;
    padding-bottom: 0;
  }

  &.no-bottom-nav {
    padding-bottom: 24px;
  }
}

.mobile-bottom-nav-spacer {
  width: 100%;
  height: calc(110px + max(14px, env(safe-area-inset-bottom, 14px)));
  min-height: calc(110px + max(14px, env(safe-area-inset-bottom, 14px)));
  flex-shrink: 0;
  pointer-events: none;
}

// Automatically collapse outer shell spacer if a page already contains an explicit bottom spacer
.mobile-content-viewport:has(.page-bottom-spacer) .mobile-bottom-nav-spacer,
.mobile-content-viewport:has(.terms-bottom-spacer) .mobile-bottom-nav-spacer,
.mobile-content-viewport:has(.delete-bottom-spacer) .mobile-bottom-nav-spacer {
  display: none !important;
  height: 0 !important;
  min-height: 0 !important;
}

// ─── Force-hide bottom navigation whenever any modal backdrop is present ───
.mobile-device-shell:has([class*="backdrop"]) .admin-bottom-nav,
.mobile-device-shell:has([class*="backdrop"]) .bottom-nav-bar,
.mobile-device-shell:has(.modal-backdrop) .admin-bottom-nav,
.mobile-device-shell:has(.modal-backdrop) .bottom-nav-bar {
  display: none !important;
  opacity: 0 !important;
  pointer-events: none !important;
  visibility: hidden !important;
}
</style>
