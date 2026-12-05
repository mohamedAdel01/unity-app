<template>
  <nav v-show="!isAnyModalOpen" class="bottom-nav-bar" :class="{ 'is-modal-hidden': isAnyModalOpen }">
    <!-- Tab 1: Home -->
    <NuxtLink to="/" class="nav-btn" :class="{ 'active': route.path === '/' }">
      <i class="pi pi-home"></i>
      <span>{{ t('Home') }}</span>
    </NuxtLink>

    <!-- Tab 2: Offers (العروض) -->
    <NuxtLink to="/patient/offers" class="nav-btn" :class="{ 'active': route.path === '/patient/offers' }">
      <i class="pi pi-tag"></i>
      <span>{{ t('Offers') }}</span>
    </NuxtLink>

    <!-- Tab 3: Center Floating Plus (+) Button -->
    <div class="center-fab-wrapper">
      <button 
        class="center-fab-btn" 
        :aria-label="t('What would you like to book today?')"
        @click="bookingModal.openQuickBook"
      >
        <i class="pi pi-plus"></i>
      </button>
      <span class="fab-label">{{ t('Book') }}</span>
    </div>

    <!-- Tab 4: Bookings (حجوزاتي) -->
    <button
      type="button"
      class="nav-btn"
      :class="{ 'active': route.path === '/patient/appointments' }"
      @click="navigateProtected('/patient/appointments')"
    >
      <i class="pi pi-calendar"></i>
      <span>{{ t('Appointments') }}</span>
    </button>

    <!-- Tab 5: Profile -->
    <button
      type="button"
      class="nav-btn"
      :class="{ 'active': route.path === '/profile' }"
      @click="navigateProtected('/profile')"
    >
      <i class="pi pi-user"></i>
      <span>{{ t('Profile') }}</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useModalState } from '@shared/composables/useModalState';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const { t } = useI18n();

const bookingModal = useBookingModal();

const { isAnyModalOpen } = useModalState();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const navigateProtected = (targetPath: string) => {
  if (!authStore.isAuthenticated) {
    bookingModal.openQuickLogin({ redirect: targetPath });
    return;
  }
  router.push(targetPath);
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.bottom-nav-bar {
  position: absolute;
  bottom: max(14px, env(safe-area-inset-bottom, 14px));
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 520px;
  height: 66px;
  background: var(--unity-navbar-bg, rgba(255, 255, 255, 0.85));
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1.5px solid var(--unity-navbar-border, rgba(255, 255, 255, 0.65));
  border-radius: 50px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 8px;
  z-index: 45;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08), 0 1px 4px rgba(0, 0, 0, 0.04);
  transition: background-color 0.25s ease, border-color 0.25s ease;

  @media (min-width: 600px) {
    max-width: 580px;
    height: 70px;
    bottom: max(20px, env(safe-area-inset-bottom, 20px));
    padding: 0 14px;

    .nav-btn {
      width: 70px;
      height: 52px;
      font-size: 0.70rem;

      i {
        font-size: 1.25rem;
      }
    }
  }

  &.is-modal-hidden {
    display: none !important;
    opacity: 0 !important;
    pointer-events: none !important;
    visibility: hidden !important;
    transform: translateY(200%) !important;
  }

  .nav-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: transparent;
    border: none;
    padding: 0;
    font-family: inherit;
    cursor: pointer;
    color: var(--unity-text-muted) !important;
    text-decoration: none;
    font-size: 0.63rem;
    font-weight: 600;
    width: 58px;
    height: 48px;
    border-radius: 24px;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

    span {
      white-space: nowrap;
      color: inherit;
    }

    i {
      font-size: 1.2rem;
      color: inherit;
      transition: transform 0.2s ease;
    }

    &:hover {
      color: var(--unity-primary) !important;
    }

    &.active {
      color: var(--unity-active-tab-text, var(--unity-primary-dark)) !important;
      background: var(--unity-primary-light);
      font-weight: 700;

      i {
        transform: scale(1.12);
        color: var(--unity-primary) !important;
      }
    }
  }

  // Center FAB Button (+)
  .center-fab-wrapper {
    position: relative;
    top: -16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;

    .center-fab-btn {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--unity-primary);
      color: #ffffff;
      border: 4px solid var(--unity-navbar-fab-border, rgba(255, 255, 255, 0.85));
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.35rem;
      cursor: pointer;
      box-shadow: 0 3px 10px rgba(var(--unity-primary-rgb), 0.16);
      transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

      &:hover {
        transform: scale(1.08) rotate(90deg);
        background: var(--unity-primary-dark);
        box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.22);
      }

      &:active {
        transform: scale(0.95);
      }
    }

    .fab-label {
      font-size: 0.62rem;
      font-weight: 600;
      color: var(--unity-text-muted);
      margin-top: 1px;
    }
  }
}
</style>
