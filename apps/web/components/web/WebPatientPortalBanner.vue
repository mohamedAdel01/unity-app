<template>
  <section class="web-portal-banner-section">
    <div class="banner-container">
      <div class="banner-card">
        <div class="banner-content">
          <h2 class="banner-title">{{ t('Track Your Prescriptions & Lab Results Anywhere') }}</h2>
          <p class="banner-desc">
            {{ t('Access your encrypted medical history, review doctor notes, reschedule appointments, and receive automated clinic notifications.') }}
          </p>

          <div class="banner-actions">
            <NuxtLink v-if="authStore.isAuthenticated" to="/patient/appointments" class="portal-cta-btn">
              <i class="pi pi-calendar"></i>
              <span>{{ t('View My Appointments') }}</span>
            </NuxtLink>
            <button v-else type="button" class="portal-cta-btn" @click="useBookingModal().openQuickLogin()">
              <i class="pi pi-sign-in"></i>
              <span>{{ t('Login to Patient Portal') }}</span>
            </button>

            <div class="app-badges-inline">
              <div class="store-pill">
                <i class="pi pi-android"></i>
                <span>Google Play</span>
              </div>
              <div class="store-pill">
                <i class="pi pi-apple"></i>
                <span>App Store</span>
              </div>
            </div>
          </div>
        </div>

        <div class="banner-visual">
          <div class="phone-mockup-frame">
            <span class="hw-btn hw-power"></span>
            <span class="hw-btn hw-vol-up"></span>
            <span class="hw-btn hw-vol-down"></span>
            <div class="phone-notch"></div>
            <div class="phone-screen">
              <!-- Ambient Top Blobs -->
              <div class="phone-blobs" aria-hidden="true">
                <span class="p-blob b1"></span>
                <span class="p-blob b2"></span>
              </div>

              <!-- Mini App Header -->
              <div class="mini-header">
                <div class="mini-user">
                  <span class="mini-avatar">{{ isRtl ? 'أ' : 'A' }}</span>
                  <div class="mini-greet">
                    <span class="g-prefix">{{ t('Welcome,') }}</span>
                    <strong class="g-name">{{ t('Ahmed Mahmoud') }}</strong>
                  </div>
                </div>
                <span class="mini-bell"><i class="pi pi-bell"></i></span>
              </div>

              <!-- Mini Upcoming Appointment -->
              <div class="mini-section-head">
                <strong>{{ t("Today's Appointments") }}</strong>
                <span>{{ t('View All') }}</span>
              </div>
              <div class="mini-apt-card">
                <div class="apt-avatar"><i class="pi pi-user"></i></div>
                <div class="apt-info">
                  <strong>{{ t('Dr. Ahmed Mostafa') }}</strong>
                  <span>10:00 AM • {{ t('Cardiology') }}</span>
                </div>
                <span class="apt-badge">{{ t('Confirmed') }}</span>
              </div>

              <!-- Mini 2x2 Categories Grid -->
              <div class="mini-section-head">
                <strong>{{ t('What are you looking for today?') }}</strong>
              </div>
              <div class="mini-grid-2x2">
                <div class="mini-cat-card">
                  <span class="cat-icon clinic"><i class="pi pi-building"></i></span>
                  <strong>{{ t('Clinic Reservation') }}</strong>
                </div>
                <div class="mini-cat-card">
                  <span class="cat-icon online"><i class="pi pi-video"></i></span>
                  <strong>{{ t('Online Video Consultation') }}</strong>
                </div>
                <div class="mini-cat-card">
                  <span class="cat-icon home"><i class="pi pi-home"></i></span>
                  <strong>{{ t('Home Visit Reservation') }}</strong>
                </div>
                <div class="mini-cat-card">
                  <span class="cat-icon lab"><i class="pi pi-heart-fill"></i></span>
                  <strong>{{ t('Medical Services') }}</strong>
                </div>
              </div>

              <!-- Mini Modern Offer Card -->
              <div class="mini-offer-card">
                <img
                  src="https://unity-clinics.com/wp-content/uploads/2026/02/about-clinic-2-600x800.jpeg"
                  alt="Unity Offer"
                  class="mini-offer-bg"
                />
                <div class="mini-offer-veil"></div>
                <span class="mini-offer-disc">-30%</span>
                <div class="mini-offer-content">
                  <strong>{{ t('Comprehensive Checkup') }}</strong>
                  <div class="mini-offer-bottom">
                    <span class="m-price">550 {{ t('EGP') }}</span>
                    <span class="m-cta">{{ t('Book Offer') }}</span>
                  </div>
                </div>
              </div>

              <!-- Mini Floating Bottom Nav -->
              <div class="mini-bottom-nav">
                <span class="m-nav active"><i class="pi pi-home"></i></span>
                <span class="m-nav"><i class="pi pi-tag"></i></span>
                <span class="m-fab"><i class="pi pi-plus"></i></span>
                <span class="m-nav"><i class="pi pi-calendar"></i></span>
                <span class="m-nav"><i class="pi pi-user"></i></span>
              </div>

              <!-- iOS Home Indicator -->
              <div class="home-indicator"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { useI18n } from '@shared/composables/useI18n';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';

const { t, isRtl } = useI18n();
const authStore = useAuthStore();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-portal-banner-section {
  padding: 56px 20px 64px;
  background: var(--unity-bg);
}

.banner-container {
  max-width: 1200px;
  margin: 0 auto;
}

.banner-card {
  background: linear-gradient(135deg, rgba(var(--unity-primary-rgb), 0.12) 0%, rgba(var(--unity-primary-rgb), 0.03) 100%),
              var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 24px;
  padding: 28px 36px;
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  align-items: center;
  gap: 28px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.04);

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    padding: 30px 24px;
  }
}

.banner-content {
  display: flex;
  flex-direction: column;
  gap: 14px;

  .portal-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 14px;
    border-radius: 9999px;
    background: rgba(var(--unity-primary-rgb), 0.12);
    color: var(--unity-primary);
    font-size: 0.78rem;
    font-weight: 700;
    width: fit-content;
  }

  .banner-title {
    font-size: 1.85rem;
    font-weight: 800;
    color: var(--unity-text-main);
    line-height: 1.3;
    margin: 0;

    @media (max-width: 640px) {
      font-size: 1.45rem;
    }
  }

  .banner-desc {
    font-size: 0.88rem;
    color: var(--unity-text-muted);
    line-height: 1.65;
    margin: 0;
    max-width: 580px;
  }

  .banner-actions {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    margin-top: 8px;

    .portal-cta-btn {
      height: 44px;
      padding: 0 22px;
      border: none;
      border-radius: 12px;
      background: var(--unity-primary);
      color: #fff;
      font-size: 0.88rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.25);
      transition: all 0.2s ease;

      &:hover {
        background: var(--unity-primary-dark);
        transform: translateY(-1px);
      }
    }

    .app-badges-inline {
      display: flex;
      align-items: center;
      gap: 10px;

      .store-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 10px;
        background: var(--unity-bg);
        border: 1px solid var(--unity-border);
        font-size: 0.80rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }
    }
  }
}

.banner-visual {
  display: flex;
  justify-content: center;

  .phone-mockup-frame {
    width: 100%;
    max-width: 232px;
    background: linear-gradient(145deg, #27272a 0%, #09090b 100%);
    border-radius: 32px;
    padding: 6px;
    box-shadow: 0 22px 46px rgba(15, 23, 42, 0.22), inset 0 0 0 1.5px rgba(255, 255, 255, 0.16);
    position: relative;

    .hw-btn {
      position: absolute;
      width: 2.5px;
      background: #27272a;
      border-radius: 2px;
    }

    .hw-power {
      right: -2.5px;
      top: 76px;
      height: 32px;
    }

    .hw-vol-up {
      left: -2.5px;
      top: 66px;
      height: 22px;
    }

    .hw-vol-down {
      left: -2.5px;
      top: 94px;
      height: 22px;
    }

    .phone-notch {
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      width: 52px;
      height: 12px;
      border-radius: 999px;
      background: #09090b;
      z-index: 10;
    }

    .phone-screen {
      position: relative;
      background: var(--unity-bg);
      border-radius: 26px;
      padding: 25px 10px 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      overflow: hidden;
    }

    .home-indicator {
      width: 68px;
      height: 3px;
      border-radius: 999px;
      background: var(--unity-text-dim);
      opacity: 0.4;
      margin: 2px auto 0;
    }

    .phone-blobs {
      position: absolute;
      inset: 0;
      pointer-events: none;

      .p-blob {
        position: absolute;
        border-radius: 50%;
      }

      .b1 {
        width: 120px;
        height: 120px;
        top: -50px;
        inset-inline-end: -25px;
        background: rgba(var(--unity-primary-rgb), 0.14);
      }

      .b2 {
        width: 90px;
        height: 90px;
        top: -35px;
        inset-inline-end: 45px;
        background: rgba(var(--unity-accent-rgb), 0.1);
      }
    }

    .mini-header {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .mini-user {
        display: flex;
        align-items: center;
        gap: 7px;

        .mini-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--unity-primary);
          color: #ffffff;
          font-size: 0.72rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mini-greet {
          display: flex;
          flex-direction: column;
          line-height: 1.15;

          .g-prefix {
            font-size: 0.56rem;
            color: var(--unity-text-muted);
          }

          .g-name {
            font-size: 0.68rem;
            font-weight: 800;
            color: var(--unity-text-main);
          }
        }
      }

      .mini-bell {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: var(--unity-surface);
        border: 1px solid var(--unity-border);
        color: var(--unity-text-main);
        font-size: 0.68rem;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    .mini-section-head {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 2px;

      strong {
        font-size: 0.66rem;
        font-weight: 800;
        color: var(--unity-text-main);
      }

      span {
        font-size: 0.56rem;
        font-weight: 700;
        color: var(--unity-primary);
      }
    }

    .mini-apt-card {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 12px;
      background: var(--unity-surface);
      border: 1px solid var(--unity-border);

      .apt-avatar {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        background: rgba(var(--unity-primary-rgb), 0.12);
        color: var(--unity-primary);
        font-size: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .apt-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;

        strong {
          font-size: 0.64rem;
          font-weight: 700;
          color: var(--unity-text-main);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        span {
          font-size: 0.54rem;
          color: var(--unity-text-muted);
        }
      }

      .apt-badge {
        font-size: 0.52rem;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(92, 128, 66, 0.14);
        color: var(--unity-primary);
        flex-shrink: 0;
      }
    }

    .mini-grid-2x2 {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;

      .mini-cat-card {
        background: var(--unity-surface);
        border: 1px solid var(--unity-border);
        border-radius: 10px;
        padding: 7px 5px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 4px;

        .cat-icon {
          width: 22px;
          height: 22px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.64rem;

          &.clinic {
            background: rgba(var(--unity-primary-rgb), 0.12);
            color: var(--unity-primary);
          }

          &.online {
            background: rgba(var(--unity-slate-rgb), 0.12);
            color: var(--unity-slate);
          }

          &.home {
            background: rgba(var(--unity-terracotta-rgb), 0.12);
            color: var(--unity-terracotta);
          }

          &.lab {
            background: rgba(var(--unity-sage-rgb), 0.12);
            color: var(--unity-sage);
          }
        }

        strong {
          font-size: 0.58rem;
          font-weight: 700;
          color: var(--unity-text-main);
          line-height: 1.25;
        }
      }
    }

    .mini-offer-card {
      position: relative;
      z-index: 1;
      border-radius: 14px;
      background: var(--unity-surface);
      border: 1px solid var(--unity-border);
      padding: 10px;
      overflow: hidden;
      min-height: 68px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .mini-offer-bg {
        position: absolute;
        inset-block: 0;
        inset-inline-end: 0;
        width: 55%;
        height: 100%;
        object-fit: cover;
        opacity: 0.35;
        pointer-events: none;
      }

      .mini-offer-veil {
        position: absolute;
        inset: 0;
        background: linear-gradient(to left, transparent 10%, var(--unity-surface) 88%);
        pointer-events: none;
      }

      .mini-offer-disc {
        position: absolute;
        top: 6px;
        inset-inline-end: 6px;
        font-size: 0.50rem;
        font-weight: 700;
        padding: 1.5px 6px;
        border-radius: 999px;
        background: rgba(var(--unity-primary-rgb), 0.14);
        color: var(--unity-primary);
        z-index: 2;
        direction: ltr;
        display: inline-block;
      }

      .mini-offer-content {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        gap: 6px;

        strong {
          font-size: 0.66rem;
          font-weight: 800;
          color: var(--unity-text-main);
          max-width: 72%;
        }

        .mini-offer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;

          .m-price {
            font-size: 0.68rem;
            font-weight: 800;
            color: var(--unity-primary);
          }

          .m-cta {
            font-size: 0.56rem;
            font-weight: 700;
            color: #ffffff;
            background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
            padding: 3px 9px;
            border-radius: 999px;
          }
        }
      }
    }

    .mini-bottom-nav {
      position: relative;
      z-index: 2;
      margin-top: 2px;
      height: 30px;
      border-radius: 999px;
      background: var(--unity-surface);
      border: 1px solid var(--unity-border);
      display: flex;
      align-items: center;
      justify-content: space-around;
      padding: 0 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);

      .m-nav {
        font-size: 0.64rem;
        color: var(--unity-text-muted);

        &.active {
          color: var(--unity-primary);
        }
      }

      .m-fab {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--unity-primary);
        color: #ffffff;
        font-size: 0.64rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: -10px;
        box-shadow: 0 4px 10px rgba(var(--unity-primary-rgb), 0.35);
      }
    }
  }
}
</style>