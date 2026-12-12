import { Capacitor } from '@capacitor/core';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default defineNuxtPlugin((nuxtApp) => {
  if (import.meta.server) return;

  // Auto-recover from stale chunk errors after a new deployment
  nuxtApp.hook('app:chunkError', () => {
    window.location.reload();
  });
  window.addEventListener('vite:preloadError', () => {
    window.location.reload();
  });

  // Ensure no stuck modal lock remains across reloads
  if (typeof document !== 'undefined') {
    document.body.classList.remove('has-open-modal');
    document.documentElement.classList.remove('has-open-modal');
  }

  // Purge stale CacheStorage & sessionStorage whenever a new build is deployed
  try {
    const config = useRuntimeConfig();
    const currentBuild = String(config.public?.APP_BUILD_ID || '');
    const savedBuild = localStorage.getItem('unity_app_build_id');
    if (currentBuild && savedBuild !== currentBuild) {
      localStorage.setItem('unity_app_build_id', currentBuild);
      sessionStorage.clear();
      if (typeof caches !== 'undefined') {
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => {});
      }
      if (savedBuild) {
        window.location.reload();
        return;
      }
    }
  } catch (_) {}

  if (Capacitor.isNativePlatform()) return;

  const deferredPrompt = useState<BeforeInstallPromptEvent | null>('pwa-deferred-prompt', () => null);
  const isPwaInstalled = useState<boolean>('pwa-is-installed', () => false);

  const checkStandalone = () => {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    );
  };

  isPwaInstalled.value = checkStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt.value = e as BeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt.value = null;
    isPwaInstalled.value = true;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    });
  }

  // Purge any leftover CacheStorage entries from older deployments & ensure no stuck modal lock
  if (typeof caches !== 'undefined') {
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .catch(() => {});
  }
  if (typeof document !== 'undefined') {
    document.body.classList.remove('has-open-modal');
    document.documentElement.classList.remove('has-open-modal');
  }
});
