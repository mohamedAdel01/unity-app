<template>
  <div v-show="!hideButtons" class="floating-actions-wrap">
    <!-- About Us Floating Button -->
    <button
      type="button"
      class="fly-action-btn is-about"
      :title="t('About Unity Clinics')"
      :aria-label="t('About Unity Clinics')"
      @click.stop.prevent="openAbout"
    >
      <i class="pi pi-info-circle"></i>
    </button>

    <!-- WhatsApp Floating Button -->
    <a
      :href="whatsappUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="fly-action-btn is-whatsapp"
      :title="t('WhatsApp Chat')"
      :aria-label="t('WhatsApp Chat')"
    >
      <i class="pi pi-whatsapp"></i>
    </a>
  </div>

  <!-- About Unity Bottom Drawer -->
  <Teleport to="body">
      <div v-if="isAboutOpen" class="about-backdrop" @click="closeAbout">
        <div class="about-sheet" role="dialog" aria-modal="true" @click.stop>
          <div class="drawer-handle-wrap" @click="closeAbout">
            <span class="drawer-handle"></span>
          </div>
          <div class="about-head">
            <div class="about-brand">
              <img src="/logo-small.webp" alt="Unity Clinics" class="about-logo" />
              <div>
                <h4>{{ t('Unity Specialized Clinics') }}</h4>
                <small>{{ t('About Unity Clinics') }}</small>
              </div>
            </div>
            <button type="button" class="about-close-btn" :aria-label="t('Close')" @click="closeAbout">
              <i class="pi pi-times"></i>
            </button>
          </div>

          <div class="about-body">
            <p class="about-desc">
              {{ t('Unity Specialized Clinics is an integrated medical center offering 20+ specialized clinics, certified senior consultants, advanced diagnostic radiology, certified laboratories, and physiotherapy units.') }}
            </p>

            <div class="about-info-list">
              <div class="about-info-item">
                <div class="info-icon"><i class="pi pi-map-marker"></i></div>
                <div class="info-content">
                  <strong>{{ t('Location') }}</strong>
                  <span>{{ t('Nasr City, Cairo, Egypt') }}</span>
                </div>
                <a
                  :href="mapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="map-link-btn"
                >
                  <i class="pi pi-external-link"></i>
                  <span>{{ t('Directions') }}</span>
                </a>
              </div>

              <div class="about-info-item">
                <div class="info-icon"><i class="pi pi-clock"></i></div>
                <div class="info-content">
                  <strong>{{ t('Working Hours') }}</strong>
                  <span>{{ t('Daily from 9:00 AM to 11:00 PM') }}</span>
                </div>
              </div>

              <div class="about-info-item">
                <div class="info-icon"><i class="pi pi-phone"></i></div>
                <div class="info-content">
                  <strong>{{ t('Contact & Hotline') }}</strong>
                  <span dir="ltr">+20 104 408 6633 • care@unity-clinics.com</span>
                </div>
              </div>
            </div>

            <a
              :href="whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="about-wa-cta"
            >
              <i class="pi pi-whatsapp"></i>
              <span>{{ t('Chat with us on WhatsApp') }}</span>
            </a>
          </div>
        </div>
      </div>
    </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, watch, onUnmounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useModalState } from '@shared/composables/useModalState';

defineProps<{
  hideButtons?: boolean;
}>();

const { t } = useI18n();
const { registerModalOpen, registerModalClose } = useModalState();

// 2. Data (refs, reactive state)
const isAboutOpen = ref(false);
const whatsappUrl = 'https://wa.me/201044086633';
const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=Unity+Specialized+Clinics+Nasr+City+Cairo';

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const openAbout = () => {
  isAboutOpen.value = true;
};

const closeAbout = () => {
  isAboutOpen.value = false;
};

// 5. Watches (watch, watchEffect)
watch(isAboutOpen, (open) => {
  if (open) {
    registerModalOpen();
  } else {
    registerModalClose();
  }
});

// 6. Hooks (onMounted, onUnmounted, etc.)
onUnmounted(() => {
  if (isAboutOpen.value) {
    registerModalClose();
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.floating-actions-wrap {
  position: absolute;
  bottom: calc(max(14px, env(safe-area-inset-bottom, 14px)) + 78px);
  inset-inline-end: 16px;
  z-index: 60;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.fly-action-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  text-decoration: none;
  color: #ffffff;
  font-size: 1.2rem;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px) scale(1.04);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.22);
  }

  &.is-whatsapp {
    background: #25d366;
  }

  &.is-about {
    background: var(--unity-primary);
    border: 1.5px solid rgba(255, 255, 255, 0.28);
  }
}

.about-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.about-sheet {
  width: 100%;
  max-width: 440px;
  max-height: 85vh;
  background: var(--unity-surface);
  border-radius: 26px 26px 0 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -10px 36px rgba(0, 0, 0, 0.22);
  animation: aboutSlideUp 0.26s cubic-bezier(0.16, 1, 0.3, 1);
  direction: rtl;

  :global([dir='ltr']) &,
  :global(html[dir='ltr']) & {
    direction: ltr;
  }

  .drawer-handle-wrap {
    display: flex;
    justify-content: center;
    padding: 10px 0 4px;
    cursor: pointer;

    .drawer-handle {
      width: 40px;
      height: 4px;
      border-radius: 9999px;
      background: var(--unity-border);
    }
  }

  .about-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--unity-border-light);

    .about-brand {
      display: flex;
      align-items: center;
      gap: 10px;

      .about-logo {
        height: 28px;
        width: auto;
        border-radius: 7px;
        object-fit: cover;
      }

      h4 {
        margin: 0;
        font-size: 0.98rem;
        font-weight: 800;
        color: var(--unity-text-main);
      }

      small {
        font-size: 0.74rem;
        color: var(--unity-text-muted);
      }
    }

    .about-close-btn {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
  }

  .about-body {
    flex: 1;
    overflow-y: auto;
    padding: 16px 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 14px;

    .about-desc {
      margin: 0;
      font-size: 0.85rem;
      line-height: 1.65;
      color: var(--unity-text-main);
    }

    .about-info-list {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .about-info-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 14px;
        background: var(--unity-bg);
        border: 1px solid var(--unity-border);

        .info-icon {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .info-content {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;

          strong {
            font-size: 0.78rem;
            font-weight: 700;
            color: var(--unity-text-main);
          }

          span {
            font-size: 0.76rem;
            color: var(--unity-text-muted);
          }
        }

        .map-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 10px;
          border-radius: 10px;
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          font-size: 0.74rem;
          font-weight: 700;
          text-decoration: none;
          flex-shrink: 0;
        }
      }
    }

    .about-wa-cta {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 44px;
      border-radius: 14px;
      background: #25d366;
      color: #ffffff;
      font-size: 0.9rem;
      font-weight: 700;
      text-decoration: none;
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.28);
    }
  }
}

@keyframes aboutSlideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>
