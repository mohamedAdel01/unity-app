import { defineNuxtConfig } from 'nuxt/config';
import { fileURLToPath } from 'node:url';

const apiUrl = process.env.NUXT_PUBLIC_API_URL || process.env.API_URL || 'https://api.unity-clinics.cyou';
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://unity-clinics.cyou';
const isWeb = process.env.IS_WEB === '1' || process.env.IS_WEB === 'true';
const appBuildId = process.env.NUXT_PUBLIC_BUILD_ID || String(Date.now());

export default defineNuxtConfig({
  extends: ['../../shared'],
  compatibilityDate: '2026-11-01',
  ssr: isWeb,
  alias: {
    '@shared': fileURLToPath(new URL('../../shared', import.meta.url)),
  },
  runtimeConfig: {
    public: {
      IS_WEB: isWeb,
      APP_BUILD_ID: appBuildId,
      SITE_URL: siteUrl,
      BASE_URL: apiUrl,
      API_URL: apiUrl,
      apiUrl: apiUrl,
      firebase: {
        apiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
        authDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
        projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
        storageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || '',
        measurementId: process.env.NUXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
      },
    },
  },

  experimental: {
    appManifest: false,
  },

  routeRules: {
    '/v1/**': {
      proxy: 'http://localhost:4000/v1/**',
    },
    '/terms-and-conditions': { redirect: '/terms' },
    '/admin/promotion': { redirect: '/admin/promotions' },
    '/help': { redirect: '/support' },
    '/prescription': { redirect: '/patient/services?tab=services&prescription=1' },
    '/sw.js': {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
    '/_nuxt/**': {
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    },
    ...(isWeb
      ? {
          '/admin/**': { ssr: false },
          '/profile': { ssr: false },
          '/patient/appointments': { ssr: false },
          '/patient/records': { ssr: false },
          '/auth/**': { ssr: false },
          '/**': {
            headers: {
              'Cache-Control': 'no-cache, no-store, must-revalidate',
            },
          },
        }
      : {}),
  },

  vite: {
    server: {
      hmr: {
        protocol: 'ws',
        host: 'localhost',
      },
    },
    define: {
      'process.env.API_URL': JSON.stringify(apiUrl),
      'process.env.NUXT_PUBLIC_API_URL': JSON.stringify(apiUrl),
      'window.__UNITY_API_URL__': JSON.stringify(apiUrl),
    },
    build: {
      reportCompressedSize: false,
      chunkSizeWarningLimit: 1000,
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalizedId = id.replace(/\\/g, '/');
            // فصل كود المشرف ولوحات الإدارة عن كود المرضى الأساسي
            if (normalizedId.includes('pages/admin') || normalizedId.includes('components/admin')) {
              return 'admin-portal';
            }
            // فصل مكتبة أرقام الهواتف
            if (normalizedId.includes('node_modules/libphonenumber-js')) {
              return 'libphonenumber';
            }
            // فصل مكتبات Capacitor
            if (normalizedId.includes('node_modules/@capacitor')) {
              return 'capacitor-vendor';
            }
          },
        },
      },
    },
  },

  devServer: {
    port: 3000,
  },

  modules: [
    '@pinia/nuxt',
  ],

  css: [
    '../../shared/assets/styles/primeicons-woff2.scss',
    '../../shared/assets/styles/main.scss',
    '../../shared/assets/styles/rtl.scss',
  ],

  app: {
    pageTransition: {
      name: 'native-slide',
      mode: 'out-in',
    },
    head: {
      title: 'عيادات يونيتي التخصصية — Unity Clinics',
      htmlAttrs: {
        lang: 'ar',
        dir: 'rtl',
      },
      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content',
        },
        {
          name: 'robots',
          content: isWeb ? 'index, follow' : 'noindex, nofollow',
        },
        {
          name: 'description',
          content: 'عيادات يونيتي التخصصية — احجز كشفك بالعيادة، كشف منزلي، استشارة أونلاين، تحاليل وأشعة بسهولة.',
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'عيادات يونيتي التخصصية — Unity Clinics' },
        { property: 'og:title', content: 'عيادات يونيتي التخصصية — Unity Clinics' },
        {
          property: 'og:description',
          content: 'احجز موعدك مع نخبة الاستشاريين، كشف منزلي، استشارة أونلاين، وخدمات التحاليل والأشعة.',
        },
        { property: 'og:url', content: siteUrl },
        { property: 'og:image', content: `${siteUrl}/logo.png` },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'عيادات يونيتي التخصصية — Unity Clinics' },
        {
          name: 'twitter:description',
          content: 'احجز موعدك مع نخبة الاستشاريين، كشف منزلي، استشارة أونلاين، وخدمات التحاليل والأشعة.',
        },
        { name: 'twitter:image', content: `${siteUrl}/logo.png` },
        { name: 'theme-color', content: '#415b2e' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/webp', href: '/favicon.webp' },
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },
});