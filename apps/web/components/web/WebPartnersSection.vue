<template>
  <section class="web-partners-section">
    <div class="section-container">
      <div class="partners-header">
        <span class="section-eyebrow">
          <i class="pi pi-verified"></i>
          <span>{{ t('Our Trusted Partners') }}</span>
        </span>
        <h2 class="section-title">{{ t('Medical & Insurance Partners') }}</h2>
        <p class="section-subtitle">
          {{ t('We collaborate with leading healthcare networks, insurance providers, and diagnostic centers.') }}
        </p>
      </div>

      <!-- Modern Marquee Track -->
      <div class="marquee-viewport">
        <div class="marquee-track">
          <div v-for="(logo, idx) in duplicatedLogos" :key="idx" class="partner-card">
            <img :src="logo" :alt="`Unity Partner ${idx + 1}`" loading="lazy" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useI18n } from '@shared/composables/useI18n';

const { t } = useI18n();

// 2. Data (refs, reactive state)
const partnerLogos = Array.from({ length: 12 }, (_, i) => {
  return `https://unity-clinics.com/wp-content/uploads/2026/03/logo${i + 1}.png`;
});

// 3. Computed (computed properties)
const duplicatedLogos = computed(() => [...partnerLogos, ...partnerLogos]);

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-partners-section {
  padding: 56px 20px;
  background: var(--unity-surface);
  border-top: 1px solid var(--unity-border);
  border-bottom: 1px solid var(--unity-border);
  overflow: hidden;

  .section-container {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 28px;
  }

  .partners-header {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;

    .section-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 14px;
      border-radius: 999px;
      background: rgba(var(--unity-primary-rgb), 0.1);
      color: var(--unity-primary);
      font-size: 0.76rem;
      font-weight: 700;
    }

    .section-title {
      margin: 0;
      font-size: clamp(1.35rem, 2.2vw, 1.85rem);
      font-weight: 800;
      color: var(--unity-text-main);
    }

    .section-subtitle {
      margin: 0;
      max-width: 560px;
      font-size: 0.88rem;
      color: var(--unity-text-muted);
      line-height: 1.55;
    }
  }

  .marquee-viewport {
    position: relative;
    width: 100%;
    overflow: hidden;
    -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%);
    mask-image: linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%);
    direction: ltr;

    &:hover .marquee-track {
      animation-play-state: paused;
    }
  }

  .marquee-track {
    display: flex;
    align-items: center;
    gap: 18px;
    width: max-content;
    animation: partnersMarquee 36s linear infinite;

    .partner-card {
      width: 148px;
      height: 82px;
      flex-shrink: 0;
      border-radius: 16px;
      background: #ffffff;
      border: 1px solid var(--unity-border);
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: var(--unity-shadow-subtle);
      transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;

      img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
        filter: grayscale(0.25);
        transition: filter 0.25s ease, transform 0.25s ease;
      }

      &:hover {
        transform: translateY(-2px);
        border-color: var(--unity-primary);
        box-shadow: var(--unity-shadow-card);

        img {
          filter: grayscale(0);
          transform: scale(1.04);
        }
      }
    }
  }
}

@keyframes partnersMarquee {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}
</style>
