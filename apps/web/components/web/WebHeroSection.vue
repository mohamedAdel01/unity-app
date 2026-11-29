<template>
  <section class="web-hero-section">
    <!-- Full-Bleed Background Image & Brand Olive Gradient Overlay -->
    <div class="hero-bg-layer" aria-hidden="true">
      <img
        src="https://unity-clinics.com/wp-content/uploads/2026/02/BG-HOMEHEADER-3-2-1024x898.webp"
        alt="Unity Specialized Clinics"
        class="hero-bg-img"
      />
      <div class="hero-bg-overlay"></div>
    </div>

    <div class="hero-container">
      <div class="hero-content-col">
        <!-- Main Headline -->
        <h1 class="hero-title">
          {{ t('Everything You Need for Your Health... In One Place') }}
        </h1>

        <!-- Primary Action -->
        <NuxtLink to="/patient" class="hero-explore-btn">
          <span>{{ t('Services & Labs') }}</span>
          <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { useI18n } from '@shared/composables/useI18n';

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-hero-section {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  padding: 104px 24px 64px;
  background: var(--unity-primary-dark);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 768px) {
    min-height: 100vh;
    min-height: 100dvh;
    padding: 92px 16px 48px;
  }

  .hero-bg-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;

    .hero-bg-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 20%;
      display: block;
    }

    .hero-bg-overlay {
      position: absolute;
      inset: 0;
      background: radial-gradient(
        circle at center,
        rgba(30, 45, 20, 0.80) 0%,
        rgba(20, 32, 14, 0.92) 100%
      );
    }
  }
}

.hero-container {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}

.hero-content-col {
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 20px;
}

.hero-title {
  font-size: clamp(2rem, 3.8vw, 3rem);
  font-weight: 800;
  color: #ffffff;
  line-height: 1.25;
  margin: 0;
  letter-spacing: -0.4px;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.25);
}

.hero-explore-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  width: 100%;
  max-width: 480px;
  margin-top: 14px;
  padding: 20px 56px;
  border-radius: 9999px;
  background: linear-gradient(135deg, #6e924a 0%, #4b6533 55%, #374c24 100%);
  color: #ffffff;
  font-size: 1.22rem;
  font-weight: 800;
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: 0 12px 32px rgba(75, 101, 51, 0.45), 0 4px 12px rgba(0, 0, 0, 0.25);
  transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;

  i {
    font-size: 1.15rem;
    transition: transform 0.22s ease;
  }

  &:hover {
    transform: translateY(-3px);
    filter: brightness(1.08);
    box-shadow: 0 16px 38px rgba(75, 101, 51, 0.58), 0 6px 16px rgba(0, 0, 0, 0.3);
  }

  @media (max-width: 768px) {
    max-width: 340px;
    padding: 18px 36px;
    font-size: 1.08rem;
  }
}
</style>