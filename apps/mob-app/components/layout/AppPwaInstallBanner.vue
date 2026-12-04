<template>
  <div v-if="shouldShowBanner" class="pwa-install-banner" role="region" :aria-label="t('Install Unity Clinics App')">
    <div class="banner-card">
      <div class="banner-main">
        <img src="/logo-small.webp" alt="Unity Clinics" class="banner-app-icon" />

        <div class="banner-copy">
          <div class="banner-title-row">
            <strong class="banner-title">{{ t('Unity Clinics App') }}</strong>
            <span class="platform-pill">
              <i :class="isIosBrowser ? 'pi pi-apple' : 'pi pi-android'"></i>
              <span>{{ isIosBrowser ? 'App Store' : t('Fast Install') }}</span>
            </span>
          </div>
          <span class="banner-sub">
            {{ isIosBrowser ? t('Download the official iPhone app from App Store') : t('Install the app for faster access & booking') }}
          </span>
        </div>

        <div class="banner-actions">
          <a
            v-if="isIosBrowser"
            :href="iosAppStoreUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-install"
          >
            <i class="pi pi-download"></i>
            <span>{{ t('Download') }}</span>
          </a>

          <button v-else type="button" class="btn-install" @click="triggerInstall">
            <i class="pi pi-download"></i>
            <span>{{ t('Install') }}</span>
          </button>

          <button type="button" class="btn-dismiss" :aria-label="t('Close')" @click="dismissBanner">
            <i class="pi pi-times"></i>
          </button>
        </div>
      </div>

      <p v-if="showManualHint && !isIosBrowser" class="manual-install-hint">
        <i class="pi pi-info-circle"></i>
        <span>{{ t('Tap your browser menu (⋮) and choose "Add to Home screen" or "Install app".') }}</span>
      </p>
    </div>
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
const IOS_APP_STORE_URL = 'https://apps.apple.com/eg/app/unity-clinics/id6834445235?l=ar';

const route = useRoute();
const { t } = useI18n();
const deferredPrompt = useState<BeforeInstallPromptEvent | null>('pwa-deferred-prompt', () => null);
const isPwaInstalled = useState<boolean>('pwa-is-installed', () => false);

// 2. Data (refs, reactive state)
const iosAppStoreUrl = IOS_APP_STORE_URL;
const isAndroidBrowser = ref(false);
const isIosBrowser = ref(false);
const isDismissed = ref(false);
const showManualHint = ref(false);

// 3. Computed (computed properties)
const hasInstallParam = computed(() => {
  return route.query.install === '1' || route.query.install === 'true';
});

const shouldShowBanner = computed(() => {
  if (import.meta.server || Capacitor.isNativePlatform()) return false;
  if (isPwaInstalled.value) return false;
  if (!isAndroidBrowser.value && !isIosBrowser.value && !hasInstallParam.value) return false;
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
  isIosBrowser.value =
    ua.includes('iphone') ||
    ua.includes('ipad') ||
    ua.includes('ipod') ||
    (ua.includes('macintosh') && ua.includes('mobile'));
  isAndroidBrowser.value = !isIosBrowser.value && ua.includes('android');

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
  padding: 10px 12px 6px;
  background: transparent;

  .banner-card {
    background: linear-gradient(135deg, var(--unity-primary-light) 0%, var(--unity-surface) 70%);
    border: 1.5px solid var(--unity-primary-border);
    border-radius: 16px;
    padding: 12px 14px;
    box-shadow: 0 8px 24px rgba(var(--unity-primary-rgb), 0.14);
  }

  .banner-main {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .banner-app-icon {
    width: 46px;
    height: 46px;
    border-radius: 13px;
    object-fit: cover;
    border: 1.5px solid var(--unity-primary-border);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
    flex-shrink: 0;
  }

  .banner-copy {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;

    .banner-title-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .banner-title {
      font-size: 0.9rem;
      font-weight: 800;
      color: var(--unity-text-main);
      line-height: 1.25;
    }

    .platform-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 9999px;
      background: rgba(var(--unity-primary-rgb), 0.12);
      color: var(--unity-primary);
      font-size: 0.64rem;
      font-weight: 700;

      i {
        font-size: 0.68rem;
      }
    }

    .banner-sub {
      font-size: 0.76rem;
      color: var(--unity-text-secondary, var(--unity-text-muted));
      line-height: 1.35;
    }
  }

  .banner-actions {
    display: flex;
    align-items: center;
    gap: 7px;
    flex-shrink: 0;

    .btn-install {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 38px;
      padding: 0 16px;
      border-radius: 12px;
      border: none;
      background: var(--unity-primary);
      color: #ffffff;
      font-family: inherit;
      font-size: 0.82rem;
      font-weight: 800;
      text-decoration: none;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(var(--unity-primary-rgb), 0.28);

      i {
        font-size: 0.82rem;
      }
    }

    .btn-dismiss {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid var(--unity-border);
      background: var(--unity-surface);
      color: var(--unity-text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 0.74rem;
    }
  }

  .manual-install-hint {
    margin: 9px 0 0;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--unity-surface);
    border: 1px dashed var(--unity-primary-border);
    color: var(--unity-primary);
    font-size: 0.74rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
    line-height: 1.4;

    i {
      flex-shrink: 0;
      font-size: 0.85rem;
    }
  }
}
</style>
