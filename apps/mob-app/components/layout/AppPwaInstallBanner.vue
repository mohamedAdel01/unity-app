<template>
  <div v-if="shouldShowBanner" class="pwa-install-banner" role="region" :aria-label="t('Install Unity Clinics App')">
    <div class="banner-main">
      <img src="/logo-small.webp" alt="Unity Clinics" class="banner-app-icon" />

      <div class="banner-copy">
        <strong class="banner-title">{{ t('Unity Clinics App') }}</strong>
        <span class="banner-sub">{{ t('Install the app for faster access & booking') }}</span>
      </div>

      <div class="banner-actions">
        <button type="button" class="btn-install" @click="triggerInstall">
          <i class="pi pi-download"></i>
          <span>{{ t('Install') }}</span>
        </button>

        <button type="button" class="btn-dismiss" :aria-label="t('Close')" @click="dismissBanner">
          <i class="pi pi-times"></i>
        </button>
      </div>
    </div>

    <p v-if="showManualHint" class="manual-install-hint">
      <i class="pi pi-info-circle"></i>
      <span>{{ t('Tap your browser menu (⋮) and choose "Add to Home screen" or "Install app".') }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { Capacitor } from '@capacitor/core';
import { useI18n } from '@shared/composables/useI18n';
import type { BeforeInstallPromptEvent } from '../../plugins/pwa-sw.client';

const DISMISS_STORAGE_KEY = 'unity_pwa_banner_dismissed';

const route = useRoute();
const { t } = useI18n();
const deferredPrompt = useState<BeforeInstallPromptEvent | null>('pwa-deferred-prompt', () => null);
const isPwaInstalled = useState<boolean>('pwa-is-installed', () => false);

// 2. Data (refs, reactive state)
const isAndroidBrowser = ref(false);
const isDismissed = ref(false);
const showManualHint = ref(false);

// 3. Computed (computed properties)
const hasInstallParam = computed(() => {
  return route.query.install === '1' || route.query.install === 'true';
});

const shouldShowBanner = computed(() => {
  if (import.meta.server || Capacitor.isNativePlatform()) return false;
  if (isPwaInstalled.value) return false;
  if (!isAndroidBrowser.value && !hasInstallParam.value) return false;
  if (isDismissed.value && !hasInstallParam.value) return false;
  return true;
});

// 4. Methods (functions, handlers)
const triggerInstall = async () => {
  if (deferredPrompt.value) {
    try {
      await deferredPrompt.value.prompt();
      const choice = await deferredPrompt.value.userChoice;
      if (choice.outcome === 'accepted') {
        isPwaInstalled.value = true;
      }
      deferredPrompt.value = null;
    } catch {
      showManualHint.value = true;
    }
    return;
  }
  showManualHint.value = !showManualHint.value;
};

const dismissBanner = () => {
  isDismissed.value = true;
  showManualHint.value = false;
  try {
    localStorage.setItem(DISMISS_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  if (Capacitor.isNativePlatform()) return;
  const ua = (navigator.userAgent || '').toLowerCase();
  isAndroidBrowser.value = ua.includes('android');

  try {
    isDismissed.value = localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
  } catch {
    isDismissed.value = false;
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.pwa-install-banner {
  position: relative;
  z-index: 50;
  flex-shrink: 0;
  background: var(--unity-surface);
  border-bottom: 1px solid var(--unity-border);
  padding: 8px 12px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);

  .banner-main {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .banner-app-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    object-fit: cover;
    border: 1px solid var(--unity-border);
    flex-shrink: 0;
  }

  .banner-copy {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;

    .banner-title {
      font-size: 0.8rem;
      font-weight: 800;
      color: var(--unity-text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .banner-sub {
      font-size: 0.7rem;
      color: var(--unity-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .banner-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;

    .btn-install {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 32px;
      padding: 0 12px;
      border-radius: 10px;
      border: none;
      background: var(--unity-primary);
      color: #ffffff;
      font-family: inherit;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;

      i {
        font-size: 0.75rem;
      }
    }

    .btn-dismiss {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 0.72rem;
    }
  }

  .manual-install-hint {
    margin: 7px 0 0;
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    font-size: 0.72rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
    line-height: 1.4;

    i {
      flex-shrink: 0;
      font-size: 0.8rem;
    }
  }
}
</style>
