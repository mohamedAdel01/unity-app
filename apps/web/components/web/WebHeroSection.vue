<template>
  <section class="web-hero-section">
    <!-- Ambient Decorative Orbs -->
    <div class="hero-ambient" aria-hidden="true">
      <span class="orb orb-1"></span>
      <span class="orb orb-2"></span>
    </div>

    <div class="hero-container">
      <div class="hero-split-grid">
        <!-- Text & Quick Booking Column -->
        <div class="hero-content-col">
          <!-- Accreditation Pill -->
          <div class="hero-badge">
            <i class="pi pi-verified"></i>
            <span>{{ t('Unity Specialized Clinics • Officially Certified') }}</span>
          </div>

          <!-- Main Headline -->
          <h1 class="hero-title">
            {{ t('Everything You Need for Your Health... In One Place') }}
          </h1>

          <!-- Short Punchy Subtitle -->
          <p class="hero-subtitle">
            {{ t('Top certified medical consultants, advanced diagnostic technology, and immediate confirmed appointments.') }}
          </p>

          <!-- Quick Interactive Booking Bar -->
          <div class="quick-booking-bar">
            <div class="field-item">
              <label><i class="pi pi-building"></i> {{ t('Specialized Clinic') }}</label>
              <select v-model="selectedClinicId" class="booking-select" @change="onClinicChange">
                <option value="">{{ t('All Clinics') }}</option>
                <option v-for="c in clinics" :key="c.id" :value="c.id">
                  {{ getLocalizedName(c) }}
                </option>
              </select>
            </div>

            <div class="field-item">
              <label><i class="pi pi-user-plus"></i> {{ t('Doctor or Examination') }}</label>
              <select v-model="selectedDoctorId" class="booking-select">
                <option value="">{{ t('Select Specialist...') }}</option>
                <option v-for="doc in availableDoctors" :key="doc.id" :value="doc.id">
                  {{ doc.name }} ({{ doc.consultation_fee ? `${doc.consultation_fee} ${t('EGP')}` : '' }})
                </option>
              </select>
            </div>

            <div class="field-btn">
              <button type="button" class="hero-book-btn" @click="handleHeroBook">
                <i class="pi pi-calendar-plus"></i>
                <span>{{ t('Book Appointment') }}</span>
              </button>
            </div>
          </div>

          <!-- Trust Credibility Micro-Pills -->
          <div class="hero-trust-row">
            <div class="trust-item">
              <i class="pi pi-check-circle"></i>
              <span>{{ t('Instant Confirmed Booking') }}</span>
            </div>
            <div class="trust-divider" />
            <div class="trust-item">
              <i class="pi pi-shield"></i>
              <span>{{ t('Certified Senior Consultants') }}</span>
            </div>
            <div class="trust-divider" />
            <div class="trust-item">
              <i class="pi pi-file"></i>
              <span>{{ t('Encrypted Digital Health Records') }}</span>
            </div>
          </div>
        </div>

        <!-- Visual Showcase Column -->
        <div class="hero-visual-col">
          <div class="visual-card">
            <img
              src="https://unity-clinics.com/wp-content/uploads/2026/02/BG-HOMEHEADER-3-2-1024x898.webp"
              alt="Unity Specialized Clinics"
              class="hero-main-img"
            />
            <div class="visual-gradient-overlay"></div>

            <div class="floating-stat-pill top-pill">
              <div class="stat-icon"><i class="pi pi-users"></i></div>
              <div class="stat-text">
                <strong>20+</strong>
                <span>{{ t('Specialized Clinics') }}</span>
              </div>
            </div>

            <div class="floating-stat-pill bottom-pill">
              <div class="stat-icon accent"><i class="pi pi-star-fill"></i></div>
              <div class="stat-text">
                <strong>4.9 / 5</strong>
                <span>{{ t('Patient Satisfaction') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, onMounted } from 'vue';
import { useI18n, resolveI18nText } from '@shared/composables/useI18n';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useUnityApi } from '@shared/composables/useUnityApi';

const { t } = useI18n();
const bookingModal = useBookingModal();
const api = useUnityApi();

// 2. Data (refs, reactive state)
const clinics = ref<any[]>([]);
const doctors = ref<any[]>([]);
const selectedClinicId = ref<string>('');
const selectedDoctorId = ref<string>('');

// 3. Computed (computed properties)
const availableDoctors = computed(() => {
  if (!selectedClinicId.value) return doctors.value;
  return doctors.value.filter(d => String(d.clinic_id) === String(selectedClinicId.value));
});

const getLocalizedName = (item: any) => {
  if (!item) return '';
  return resolveI18nText(item);
};

// 4. Methods (functions, handlers)
const CLINICS = async () => {
  try {
    const res = await api.apiRequest({ service: 'CLINICS' });
    if (res?.data) {
      clinics.value = Array.isArray(res.data) ? res.data : (res.data.clinics || []);
    }
  } catch (_) {}
};

const DOCTORS = async () => {
  try {
    const res = await api.apiRequest({ service: 'DOCTORS', filter: { limit: 50 } });
    if (res?.data) {
      doctors.value = Array.isArray(res.data) ? res.data : (res.data.doctors || []);
    }
  } catch (_) {}
};

const onClinicChange = () => {
  selectedDoctorId.value = '';
};

const handleHeroBook = () => {
  let doc = null;
  if (selectedDoctorId.value) {
    doc = doctors.value.find(d => String(d.id) === String(selectedDoctorId.value));
  } else if (availableDoctors.value.length > 0) {
    doc = availableDoctors.value[0];
  }
  bookingModal.openBookingFlow({
    doctor: doc || undefined,
  });
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  CLINICS();
  DOCTORS();
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-hero-section {
  position: relative;
  padding: 56px 20px 64px;
  background: var(--unity-surface);
  overflow: hidden;
  border-bottom: 1px solid var(--unity-border);

  .hero-ambient {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;

    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(40px);
    }

    .orb-1 {
      width: 340px;
      height: 340px;
      top: -120px;
      inset-inline-end: -80px;
      background: rgba(var(--unity-primary-rgb), 0.12);
    }

    .orb-2 {
      width: 280px;
      height: 280px;
      bottom: -100px;
      inset-inline-start: -80px;
      background: rgba(var(--unity-accent-rgb), 0.1);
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

.hero-split-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 36px;
  align-items: center;

  @media (min-width: 980px) {
    grid-template-columns: 1.2fr 0.8fr;
    gap: 48px;
  }
}

.hero-content-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: start;
  gap: 16px;
}

.hero-visual-col {
  .visual-card {
    position: relative;
    border-radius: 28px;
    overflow: hidden;
    aspect-ratio: 4 / 3.5;
    border: 1.5px solid var(--unity-border);
    box-shadow: 0 24px 54px rgba(15, 23, 42, 0.12);
    background: var(--unity-bg);

    .hero-main-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .visual-gradient-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, transparent 45%, rgba(15, 23, 42, 0.45) 100%);
      pointer-events: none;
    }

    .floating-stat-pill {
      position: absolute;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.7);
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);

      :global([data-theme='dark']) &,
      :global(html.dark) & {
        background: rgba(17, 24, 39, 0.9);
        border-color: rgba(255, 255, 255, 0.12);
      }

      &.top-pill {
        top: 14px;
        inset-inline-start: 14px;
      }

      &.bottom-pill {
        bottom: 14px;
        inset-inline-end: 14px;
      }

      .stat-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: rgba(var(--unity-primary-rgb), 0.14);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;

        &.accent {
          background: rgba(245, 158, 11, 0.16);
          color: #f59e0b;
        }
      }

      .stat-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;

        strong {
          font-size: 0.92rem;
          font-weight: 800;
          color: var(--unity-text-main);
        }

        span {
          font-size: 0.72rem;
          color: var(--unity-text-muted);
          font-weight: 600;
        }
      }
    }
  }
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 9999px;
  background: rgba(var(--unity-primary-rgb), 0.1);
  border: 1px solid rgba(var(--unity-primary-rgb), 0.25);
  color: var(--unity-primary);
  font-size: 0.82rem;
  font-weight: 700;
}

.hero-title {
  font-size: 2.35rem;
  font-weight: 800;
  color: var(--unity-text-main);
  line-height: 1.25;
  margin: 0;
  letter-spacing: -0.5px;

  @media (max-width: 768px) {
    font-size: 1.8rem;
  }
}

.hero-subtitle {
  font-size: 1.05rem;
  color: var(--unity-text-muted);
  line-height: 1.6;
  margin: 0;
  max-width: 700px;

  @media (max-width: 768px) {
    font-size: 0.92rem;
  }
}

// Quick Interactive Booking Bar
.quick-booking-bar {
  width: 100%;
  max-width: 860px;
  margin-top: 14px;
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 18px;
  padding: 12px 16px;
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 12px;
  align-items: end;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.06);

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
    padding: 14px;
    gap: 10px;
  }

  .field-item {
    display: flex;
    flex-direction: column;
    text-align: start;
    gap: 4px;

    label {
      font-size: 0.80rem;
      font-weight: 700;
      color: var(--unity-text-main);
      display: flex;
      align-items: center;
      gap: 6px;

      i {
        color: var(--unity-primary);
        font-size: 0.84rem;
      }
    }

    .booking-select {
      height: 44px;
      padding: 0 12px;
      border-radius: 12px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-main);
      font-size: 0.86rem;
      font-weight: 600;
      font-family: inherit;
      outline: none;
      transition: all 0.2s ease;

      &:focus {
        border-color: var(--unity-primary);
        background: var(--unity-surface);
        box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.12);
      }
    }
  }

  .field-btn {
    .hero-book-btn {
      height: 44px;
      padding: 0 24px;
      border-radius: 12px;
      background: var(--unity-primary);
      color: #fff;
      font-size: 0.90rem;
      font-weight: 700;
      border: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.25);
      transition: all 0.2s ease;
      white-space: nowrap;

      &:hover {
        background: var(--unity-primary-dark);
        transform: translateY(-1px);
      }

      @media (max-width: 720px) {
        width: 100%;
      }
    }
  }
}

// Trust Row
.hero-trust-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 8px;

  .trust-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--unity-text-muted);

    i {
      color: var(--unity-primary);
      font-size: 0.9rem;
    }
  }

  .trust-divider {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--unity-border);

    @media (max-width: 600px) {
      display: none;
    }
  }
}
</style>