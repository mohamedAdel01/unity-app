<template>
  <div class="profile-footer-section">
    <!-- Logout Button -->
    <button 
      type="button" 
      class="logout-action-btn" 
      :disabled="isLoggingOut" 
      @click="handleLogout"
    >
      <i v-if="isLoggingOut" class="pi pi-spin pi-spinner"></i>
      <i v-else class="pi pi-sign-out"></i>
      <span>{{ isLoggingOut ? t('Logging out...') : t('Log Out of Account') }}</span>
    </button>

    <!-- App Compliance Badge & Build Number -->
    <div class="compliance-box">
      <div class="unity-brand-seal">
        <img src="/logo.webp" alt="عيادات يونيتي التخصصية" class="footer-brand-logo" />
      </div>
      <div class="moh-badge">
        <i class="pi pi-verified"></i>
        <span>{{ t('Unity Specialized Clinics • Officially Certified') }}</span>
      </div>
      <p class="build-version">{{ t('Sehaty Care App • Version 2.4.1 (Build 890)') }}</p>
      <NuxtLink to="/delete-account" class="delete-account-link">
        {{ t('Request Account Deletion') }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@shared/stores/auth';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useI18n } from '@shared/composables/useI18n';

const router = useRouter();
const authStore = useAuthStore();
const api = useUnityApi();
const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)
const isLoggingOut = ref(false);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const handleLogout = async () => {
  if (isLoggingOut.value) return;
  isLoggingOut.value = true;

  try {
    // Attempt backend logout to revoke token with safety timeout
    await Promise.race([
      api.apiRequest({ module: 'auth', service: 'LOGOUT', pinia: false }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Logout network timeout')), 2500))
    ]);
  } catch (err) {
    console.warn('Backend logout warning (handled cleanly):', err);
  } finally {
    // 1. Always clear client-side auth state completely
    await authStore.logout();
    isLoggingOut.value = false;

    // 2. Perform definitive client navigation to home page
    try {
      await router.replace('/');
    } catch {
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  }
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.profile-footer-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 4px;
  padding-bottom: 30px;

  .logout-action-btn {
    width: 100%;
    padding: 13px;
    border-radius: 16px;
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fee2e2;
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.2s;

    i {
      font-size: 0.95rem;

      &.rtl-flip {
        transform: scaleX(-1);
      }
    }

    &:hover:not(:disabled) {
      background: #fee2e2;
    }

    :global([data-theme='dark']) &,
    :global(html.dark) & {
      background: rgba(239, 68, 68, 0.12);
      color: #f87171;
      border-color: rgba(239, 68, 68, 0.28);

      &:hover:not(:disabled) {
        background: rgba(239, 68, 68, 0.20);
      }
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      pointer-events: none;
    }
  }

  .compliance-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 4px;

    .unity-brand-seal {
      background: transparent;
      padding: 4px 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 2px;

      .footer-brand-logo {
        height: 38px;
        width: 38px;
        border-radius: 12px;
        object-fit: cover;
      }
    }

    .moh-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--unity-primary);

      i {
        font-size: 0.85rem;
      }
    }

    .build-version {
      font-size: 0.68rem;
      color: var(--unity-text-dim);
    }

    .delete-account-link {
      font-size: 0.74rem;
      color: #ef4444;
      text-decoration: underline;
      cursor: pointer;
      margin-top: 4px;
      opacity: 0.85;
      transition: opacity 0.2s;

      &:hover {
        opacity: 1;
      }
    }
  }
}
</style>
