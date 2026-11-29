<template>
  <section class="web-video-section">
    <div class="section-container">
      <div class="video-grid-layout">
        <!-- Info & Highlights Column -->
        <div class="video-info-col">
          <span class="section-eyebrow">
            <i class="pi pi-play-circle"></i>
            <span>{{ t('Inside Unity Clinics') }}</span>
          </span>

          <h2 class="section-title">
            {{ t('Discover an Integrated Medical Experience Built Around Your Comfort') }}
          </h2>

          <p class="section-desc">
            {{ t('Explore our specialized clinics, advanced diagnostic radiology, certified laboratories, and physical therapy units equipped with the latest medical technology.') }}
          </p>

          <div class="highlights-grid">
            <div class="highlight-pill">
              <div class="pill-icon"><i class="pi pi-heart-fill"></i></div>
              <div class="pill-text">
                <strong>{{ t('20+ Specialized Clinics') }}</strong>
                <span>{{ t('Senior consultants across all fields') }}</span>
              </div>
            </div>

            <div class="highlight-pill">
              <div class="pill-icon"><i class="pi pi-bolt"></i></div>
              <div class="pill-text">
                <strong>{{ t('Diagnostic Labs & Radiology') }}</strong>
                <span>{{ t('Accurate & fast digital results') }}</span>
              </div>
            </div>
          </div>

          <div class="action-row">
            <button type="button" class="btn-primary-pill" @click="bookingModal.openQuickBook()">
              <i class="pi pi-calendar-plus"></i>
              <span>{{ t('Book Your Visit Now') }}</span>
            </button>
            <a
              href="https://www.youtube.com/@unityclinics"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline-pill"
            >
              <i class="pi pi-youtube"></i>
              <span>{{ t('Watch More Videos') }}</span>
            </a>
          </div>
        </div>

        <!-- Cinema Video Player & Clinic Gallery Column -->
        <div class="video-media-col">
          <div class="cinema-frame">
            <iframe
              v-if="isPlaying"
              src="https://www.youtube.com/embed/NTbc8xDmzC0?autoplay=1&rel=0"
              title="Unity Specialized Clinics"
              class="youtube-iframe"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>

            <div v-else class="video-poster" @click="isPlaying = true">
              <img
                src="https://unity-clinics.com/wp-content/uploads/2026/02/about-clinic-2.jpeg"
                alt="Unity Specialized Clinics"
                class="poster-img"
                loading="lazy"
              />
              <div class="poster-overlay"></div>
              <button type="button" class="play-trigger-btn" :aria-label="t('Play Video')">
                <span class="pulse-ring"></span>
                <i class="pi pi-play"></i>
              </button>
              <div class="poster-caption">
                <span class="caption-badge">{{ t('Clinic Tour') }}</span>
                <strong>{{ t('Unity Specialized Clinics • Nasr City') }}</strong>
              </div>
            </div>
          </div>

          <!-- 4-Photo Mini Clinic Strip -->
          <div class="clinic-gallery-strip">
            <div v-for="(imgUrl, idx) in galleryImages" :key="idx" class="gallery-thumb">
              <img :src="imgUrl" :alt="`Unity Clinic ${idx + 1}`" loading="lazy" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useBookingModal } from '@shared/composables/useBookingModal';

const { t } = useI18n();
const bookingModal = useBookingModal();

// 2. Data (refs, reactive state)
const isPlaying = ref(false);

const galleryImages = [
  'https://unity-clinics.com/wp-content/uploads/2026/03/1-scaled.jpeg',
  'https://unity-clinics.com/wp-content/uploads/2026/03/2-scaled.jpeg',
  'https://unity-clinics.com/wp-content/uploads/2026/03/3-scaled.jpeg',
  'https://unity-clinics.com/wp-content/uploads/2026/03/4-scaled.jpeg',
];

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.web-video-section {
  padding: 64px 20px;
  background: var(--unity-bg);
  position: relative;
  overflow: hidden;

  .section-container {
    max-width: 1200px;
    margin: 0 auto;
  }

  .video-grid-layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 36px;
    align-items: center;

    @media (min-width: 960px) {
      grid-template-columns: 1fr 1.15fr;
      gap: 48px;
    }
  }

  .video-info-col {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .section-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      align-self: flex-start;
      padding: 6px 14px;
      border-radius: 999px;
      background: rgba(var(--unity-primary-rgb), 0.1);
      color: var(--unity-primary);
      font-size: 0.78rem;
      font-weight: 700;
    }

    .section-title {
      margin: 0;
      font-size: clamp(1.45rem, 2.5vw, 2.05rem);
      font-weight: 800;
      color: var(--unity-text-main);
      line-height: 1.35;
    }

    .section-desc {
      margin: 0;
      font-size: 0.92rem;
      color: var(--unity-text-muted);
      line-height: 1.7;
    }

    .highlights-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      margin-top: 4px;

      @media (min-width: 560px) {
        grid-template-columns: 1fr 1fr;
      }

      .highlight-pill {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 16px;
        background: var(--unity-surface);
        border: 1px solid var(--unity-border);
        box-shadow: var(--unity-shadow-subtle);

        .pill-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: rgba(var(--unity-primary-rgb), 0.1);
          color: var(--unity-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.05rem;
          flex-shrink: 0;
        }

        .pill-text {
          display: flex;
          flex-direction: column;
          gap: 2px;

          strong {
            font-size: 0.84rem;
            font-weight: 700;
            color: var(--unity-text-main);
          }

          span {
            font-size: 0.74rem;
            color: var(--unity-text-muted);
          }
        }
      }
    }

    .action-row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 6px;

      .btn-primary-pill {
        height: 46px;
        padding: 0 22px;
        border: none;
        border-radius: 999px;
        background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
        color: #ffffff;
        font-size: 0.86rem;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(var(--unity-primary-rgb), 0.25);
        transition: transform 0.2s ease, filter 0.2s ease;

        &:hover {
          transform: translateY(-1px);
          filter: brightness(1.05);
        }
      }

      .btn-outline-pill {
        height: 46px;
        padding: 0 20px;
        border-radius: 999px;
        border: 1.5px solid var(--unity-border);
        background: var(--unity-surface);
        color: var(--unity-text-main);
        font-size: 0.86rem;
        font-weight: 700;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: border-color 0.2s ease, color 0.2s ease;

        i {
          color: #ef4444;
          font-size: 1.05rem;
        }

        &:hover {
          border-color: var(--unity-primary);
          color: var(--unity-primary);
        }
      }
    }
  }

  .video-media-col {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .cinema-frame {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 24px;
      overflow: hidden;
      background: #0f172a;
      border: 1.5px solid var(--unity-border);
      box-shadow: 0 20px 45px rgba(15, 23, 42, 0.14);

      .youtube-iframe {
        width: 100%;
        height: 100%;
        display: block;
      }

      .video-poster {
        position: relative;
        width: 100%;
        height: 100%;
        cursor: pointer;

        .poster-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .poster-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(15, 23, 42, 0.15) 0%, rgba(15, 23, 42, 0.72) 100%);
        }

        &:hover .poster-img {
          transform: scale(1.04);
        }

        .play-trigger-btn {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 68px;
          height: 68px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
          color: #ffffff;
          font-size: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 10px 28px rgba(var(--unity-primary-rgb), 0.45);
          z-index: 2;

          i {
            margin-inline-start: 3px;
          }

          .pulse-ring {
            position: absolute;
            inset: -10px;
            border-radius: 50%;
            border: 2px solid rgba(255, 255, 255, 0.55);
            animation: pulseRing 2s infinite;
          }
        }

        .poster-caption {
          position: absolute;
          bottom: 16px;
          inset-inline-start: 18px;
          inset-inline-end: 18px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          z-index: 2;

          .caption-badge {
            align-self: flex-start;
            padding: 3px 10px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.18);
            backdrop-filter: blur(8px);
            color: #ffffff;
            font-size: 0.7rem;
            font-weight: 700;
          }

          strong {
            color: #ffffff;
            font-size: 0.95rem;
            font-weight: 700;
          }
        }
      }
    }

    .clinic-gallery-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;

      .gallery-thumb {
        aspect-ratio: 4 / 3;
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid var(--unity-border);
        background: var(--unity-surface);

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;

          &:hover {
            transform: scale(1.06);
          }
        }
      }
    }
  }
}

@keyframes pulseRing {
  0% {
    transform: scale(0.92);
    opacity: 0.85;
  }
  70% {
    transform: scale(1.22);
    opacity: 0;
  }
  100% {
    transform: scale(1.22);
    opacity: 0;
  }
}
</style>
