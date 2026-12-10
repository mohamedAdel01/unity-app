<template>
  <section class="section-container">
    <div class="section-header">
      <h4>{{ t('What are you looking for today?') }}</h4>
    </div>

    <div class="categories-grid">
      <!-- 1. In-Clinic Doctor Reservation Card -->
      <div 
        class="category-card clinic-card" 
        @click="navigateToCategory('clinic')"
      >
        <div class="cat-icon-wrap icon-clinic">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4.5 3v5a6.5 6.5 0 0 0 13 0V3"/>
            <path d="M3 3h3"/>
            <path d="M16 3h3"/>
            <path d="M11 14.5V18a3 3 0 0 0 6 0v-2"/>
            <circle cx="17" cy="16" r="2"/>
          </svg>
        </div>

        <div class="cat-content">
          <h5>{{ t('Clinic Reservation') }}</h5>
          <p>{{ t('In-clinic appointments & specialized consultations') }}</p>
        </div>

        <div class="card-action-pill clinic-pill">
          <i v-if="loadingCategory === 'clinic'" class="pi pi-spin pi-spinner"></i>
          <span>{{ t('Book Clinic Visit') }}</span>
        </div>
      </div>

      <!-- 2. Online Video Consultation Card -->
      <div 
        class="category-card online-card" 
        @click="navigateToCategory('online')"
      >
        <div class="cat-icon-wrap icon-online">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="6" width="14" height="12" rx="2"/>
            <path d="m16 10 6-3v10l-6-3Z"/>
          </svg>
        </div>

        <div class="cat-content">
          <h5>{{ t('Online Video Consultation') }}</h5>
          <p>{{ t('Virtual consultations via Google Meet') }}</p>
        </div>

        <div class="card-action-pill online-pill">
          <i v-if="loadingCategory === 'online'" class="pi pi-spin pi-spinner"></i>
          <span>{{ t('Book Video Call') }}</span>
        </div>
      </div>

      <!-- 3. Home Visit Reservation Card -->
      <div 
        class="category-card home-card" 
        @click="navigateToCategory('home')"
      >
        <div class="cat-icon-wrap icon-home">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 10.5 12 3l9 7.5"/>
            <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>
            <path d="M12 11v6"/>
            <path d="M9 14h6"/>
          </svg>
        </div>

        <div class="cat-content">
          <h5>{{ t('Home Visit Reservation') }}</h5>
          <p>{{ t('Doctor & nursing visits at your doorstep') }}</p>
        </div>

        <div class="card-action-pill home-pill">
          <i v-if="loadingCategory === 'home'" class="pi pi-spin pi-spinner"></i>
          <span>{{ t('Book Home Visit') }}</span>
        </div>
      </div>

      <!-- 4. Lab & Diagnostic Tests Card (Harmonious Olive-Green Medical Palette) -->
      <div 
        class="category-card lab-card" 
        @click="navigateToCategory('lab')"
      >
        <div class="cat-icon-wrap icon-lab">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 2v7.31L4.35 18.5A2 2 0 0 0 6.07 22h11.86a2 2 0 0 0 1.72-3.5L14 9.31V2"/>
            <path d="M8.5 2h7"/>
            <path d="M7 16h10"/>
          </svg>
        </div>

        <div class="cat-content">
          <h5>{{ t('Book Tests & Lab Examinations') }}</h5>
          <p>{{ t('Lab tests, diagnostics & comprehensive packages') }}</p>
        </div>

        <div class="card-action-pill lab-pill">
          <i v-if="loadingCategory === 'lab'" class="pi pi-spin pi-spinner"></i>
          <span>{{ t('Explore Tests') }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';

const router = useRouter();
const { t } = useI18n();

// 2. Data (refs, reactive state)
const loadingCategory = ref<'clinic' | 'online' | 'home' | 'lab' | null>(null);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const navigateToCategory = async (type: 'clinic' | 'online' | 'home' | 'lab') => {
  if (loadingCategory.value) return;
  loadingCategory.value = type;
  try {
    if (type === 'clinic') {
      await router.push('/patient/services?tab=doctors&type=clinic');
    } else if (type === 'online') {
      await router.push('/patient/services?tab=doctors&type=online');
    } else if (type === 'home') {
      await router.push('/patient/services?tab=doctors&type=home');
    } else {
      await router.push('/patient/services?tab=services');
    }
  } finally {
    loadingCategory.value = null;
  }
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.section-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;

  .section-header {
    display: flex;
    align-items: center;
    justify-content: flex-start;

    h4 {
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--unity-text-main);
      opacity: 0.9;
      margin: 0;
      line-height: 1.3;
    }
  }
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 11px;

  @media (min-width: 640px) {
    gap: 16px;
  }

  .category-card {
    position: relative;
    border-radius: 20px;
    padding: 18px 12px 14px;
    min-height: 185px;

    @media (min-width: 640px) {
      padding: 22px 18px 18px;
      min-height: 190px;
    }
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
    background: var(--unity-surface);
    border: 1.5px solid var(--unity-border);

    // ─── 1. Clinic Reservation Card (Emerald Green Theme) ───
    &.clinic-card {
      .icon-clinic {
        background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.25);
      }

      .clinic-pill {
        background: rgba(var(--unity-accent-rgb), 0.10);
        color: var(--unity-primary);
        border: 1px solid rgba(var(--unity-accent-rgb), 0.20);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-accent-rgb), 0.16);
          color: var(--unity-accent-light);
          border-color: rgba(var(--unity-accent-rgb), 0.32);
        }

        &:hover {
          background: var(--unity-primary);
          color: #ffffff !important;
          box-shadow: 0 4px 12px rgba(var(--unity-primary-rgb), 0.25);
        }
      }
    }

    // ─── 2. Online Video Consultation Card (Muted Slate Blue) ───
    &.online-card {
      .icon-online {
        background: linear-gradient(135deg, var(--unity-slate) 0%, var(--unity-slate-light) 100%);
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(var(--unity-slate-rgb), 0.25);
      }

      .online-pill {
        background: rgba(var(--unity-slate-rgb), 0.10);
        color: var(--unity-slate);
        border: 1px solid rgba(var(--unity-slate-rgb), 0.20);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-slate-rgb), 0.16);
          color: var(--unity-slate-light);
          border-color: rgba(var(--unity-slate-rgb), 0.32);
        }

        &:hover {
          background: var(--unity-slate);
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(var(--unity-slate-rgb), 0.25);
        }
      }
    }

    // ─── 3. Home Visit Reservation Card (Warm Muted Terracotta) ───
    &.home-card {
      .icon-home {
        background: linear-gradient(135deg, var(--unity-terracotta) 0%, var(--unity-terracotta-light) 100%);
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(var(--unity-terracotta-rgb), 0.25);
      }

      .home-pill {
        background: rgba(var(--unity-terracotta-rgb), 0.10);
        color: var(--unity-terracotta);
        border: 1px solid rgba(var(--unity-terracotta-rgb), 0.20);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-terracotta-rgb), 0.16);
          color: var(--unity-terracotta-light);
          border-color: rgba(var(--unity-terracotta-rgb), 0.32);
        }

        &:hover {
          background: var(--unity-terracotta);
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(var(--unity-terracotta-rgb), 0.25);
        }
      }
    }

    // ─── 4. Lab & Diagnostic Tests Card (Deep Eucalyptus Sage) ───
    &.lab-card {
      .icon-lab {
        background: linear-gradient(135deg, var(--unity-sage) 0%, var(--unity-sage-light) 100%);
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(var(--unity-sage-rgb), 0.25);
      }

      .lab-pill {
        background: rgba(var(--unity-sage-rgb), 0.10);
        color: var(--unity-sage);
        border: 1px solid rgba(var(--unity-sage-rgb), 0.20);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-sage-rgb), 0.16);
          color: var(--unity-sage-light);
          border-color: rgba(var(--unity-sage-rgb), 0.32);
        }

        &:hover {
          background: var(--unity-sage);
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(var(--unity-sage-rgb), 0.25);
        }
      }
    }

    &:hover {
      border-color: rgba(var(--unity-primary-rgb), 0.35);
      box-shadow: var(--unity-shadow-card);
    }

    &:active {
      transform: scale(0.98);
    }

    .cat-icon-wrap {
      width: 48px;
      height: 48px;
      border-radius: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
      flex-shrink: 0;
      transition: transform 0.25s ease;
    }

    .cat-content {
      display: flex;
      flex-direction: column;
      flex: 1;
      margin-bottom: 12px;

      h5 {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--unity-text-main);
        margin: 0 0 4px;
        line-height: 1.35;
      }

      p {
        font-size: 0.67rem;
        line-height: 1.35;
        color: var(--unity-text-dim);
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
    }

    .card-action-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 38px;
      padding: 9px 14px;
      border-radius: 11px;
      font-size: 0.76rem;
      font-weight: 700;
      width: 100%;
      margin-top: auto;
      transition: all 0.2s ease;

      i {
        font-size: 0.64rem;
        transition: transform 0.2s ease;
      }
    }
  }
}
</style>
