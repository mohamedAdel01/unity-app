import { initializeApp, getApps } from 'firebase/app';
import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics';
import { Capacitor } from '@capacitor/core';

export default defineNuxtPlugin(async () => {
  let analytics: Analytics | null = null;

  try {
    // Web-only: native iOS and Android track via their own Firebase SDK streams
    if (Capacitor.isNativePlatform()) {
      return { provide: { analytics: null } };
    }

    const config = useRuntimeConfig();
    const firebaseConfig = config.public?.firebase as Record<string, string> | undefined;

    if (!firebaseConfig?.apiKey || !firebaseConfig?.appId || !firebaseConfig?.measurementId) {
      return { provide: { analytics: null } };
    }

    const supported = await isSupported();
    if (!supported) {
      return { provide: { analytics: null } };
    }

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    analytics = getAnalytics(app);

    const trackPageView = (path: string) => {
      if (!analytics) return;
      logEvent(analytics, 'page_view', {
        page_path: path,
        page_location: typeof window !== 'undefined' ? window.location.href : path,
        page_title: typeof document !== 'undefined' ? document.title : undefined,
      });
    };

    // Track initial visit
    const router = useRouter();
    trackPageView(router.currentRoute.value.fullPath);

    // Track subsequent SPA route visits
    router.afterEach((to) => {
      nextTick(() => {
        trackPageView(to.fullPath);
      });
    });
  } catch (err) {
    console.warn('[Firebase Analytics] Failed to initialize:', err);
  }

  return {
    provide: {
      analytics,
    },
  };
});
