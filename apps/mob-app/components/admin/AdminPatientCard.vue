<template>
  <div
    class="admin-patient-card"
    :dir="isRtl ? 'rtl' : 'ltr'"
    :class="isRtl ? 'card-rtl' : 'card-ltr'"
  >
    <!-- 1. Patient Profile Row -->
    <div class="patient-profile-row">
      <!-- Identity Cell: Avatar + Status Dot + Name + Phone/Clinic -->
      <div class="patient-identity-cell">
        <div class="avatar-holder">
          <img
            v-if="patient.avatar && !avatarLoadError"
            :src="resolveAvatar(patient.avatar)"
            :alt="patient.name"
            class="avatar-photo"
            @error="avatarLoadError = true"
          />
          <div v-else class="avatar-placeholder">
            <span class="avatar-initial">{{ getInitial(patient.name) }}</span>
          </div>
          <span class="status-dot online"></span>
        </div>

        <div class="patient-details" :class="isRtl ? 'details-rtl' : 'details-ltr'">
          <div class="name-status-line">
            <h4 class="patient-name">{{ patient.name }}</h4>
            <span class="inline-status-dot online"></span>
          </div>
          <p class="sub-info-line">
            <span v-if="patient.clinic">{{ patient.clinic }}</span>
            <template v-if="patient.phone">
              <span v-if="patient.clinic" class="dot-separator">•</span>
              <span class="patient-phone-tag" dir="ltr"><i class="pi pi-phone"></i> {{ patient.phone }}</span>
            </template>
          </p>
          <p v-if="patient.last_visit" class="last-visit-line">
            {{ t('Last Visit') }}: {{ patient.last_visit }}
          </p>
        </div>
      </div>

      <!-- Controls Cell: Gear Action with Dropdown -->
      <div class="patient-controls-cell" @click.stop>
        <div class="gear-menu-wrapper">
          <button
            type="button"
            class="btn-gear-action"
            :class="{ 'is-active': isGearMenuOpen }"
            :title="t('Manage Patient')"
            :aria-label="t('Manage Patient')"
            @click.stop="toggleGearMenu"
          >
            <i class="pi pi-cog"></i>
          </button>

          <!-- Dropdown Menu -->
          <transition name="dropdown-anim">
            <div
              v-if="isGearMenuOpen"
              class="gear-dropdown-menu"
              :class="isRtl ? 'dropdown-rtl' : 'dropdown-ltr'"
              @click.stop
            >
              <!-- 1. Medical File -->
              <button
                type="button"
                class="dropdown-menu-item"
                @click.stop="onSelectFile"
              >
                <div class="item-icon-pill icon-file">
                  <i class="pi pi-folder"></i>
                </div>
                <span class="item-title">{{ t('Medical File') }}</span>
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'" class="item-chevron"></i>
              </button>

              <div class="dropdown-menu-divider" />

              <!-- 2. Book Appointment -->
              <button
                type="button"
                class="dropdown-menu-item"
                @click.stop="onSelectBook"
              >
                <div class="item-icon-pill icon-book">
                  <i class="pi pi-calendar-plus"></i>
                </div>
                <span class="item-title">{{ t('Book Appointment') }}</span>
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'" class="item-chevron"></i>
              </button>

              <div class="dropdown-menu-divider" />

              <!-- 3. Edit Patient -->
              <button
                type="button"
                class="dropdown-menu-item"
                @click.stop="onSelectEdit"
              >
                <div class="item-icon-pill icon-edit">
                  <i class="pi pi-pencil"></i>
                </div>
                <span class="item-title">{{ t('Edit Patient') }}</span>
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'" class="item-chevron"></i>
              </button>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';

const props = defineProps<{
  patient: any;
}>();

const emit = defineEmits<{
  (e: 'view-file', patient: any): void;
  (e: 'book', patient: any): void;
  (e: 'edit', patient: any): void;
}>();

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)
const isGearMenuOpen = ref(false);
const avatarLoadError = ref(false);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const toggleGearMenu = () => {
  isGearMenuOpen.value = !isGearMenuOpen.value;
};

const closeGearMenu = () => {
  isGearMenuOpen.value = false;
};

const onSelectFile = () => {
  closeGearMenu();
  emit('view-file', props.patient);
};

const onSelectBook = () => {
  closeGearMenu();
  emit('book', props.patient);
};

const onSelectEdit = () => {
  closeGearMenu();
  emit('edit', props.patient);
};

const getInitial = (name?: string) => {
  if (!name) return 'م';
  return name.trim().charAt(0).toUpperCase();
};

const resolveAvatar = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/')) {
    return url;
  }
  const config = useRuntimeConfig();
  const baseUrl = config.public?.API_URL || config.public?.apiUrl || 'http://localhost:4000';
  return `${baseUrl}${url}`;
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.patient?.avatar,
  () => {
    avatarLoadError.value = false;
  }
);

// 6. Hooks (onMounted, onUnmounted, etc.)
const onWindowClick = () => {
  closeGearMenu();
};

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('click', onWindowClick);
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('click', onWindowClick);
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-patient-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 22px;
  padding: 16px 18px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  gap: 12px;
  direction: inherit;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &[dir='ltr'],
  &.card-ltr {
    direction: ltr !important;

    .patient-profile-row .patient-identity-cell .patient-details {
      text-align: left !important;
      align-items: flex-start !important;
    }
  }

  &[dir='rtl'],
  &.card-rtl {
    direction: rtl !important;

    .patient-profile-row .patient-identity-cell .patient-details {
      text-align: right !important;
      align-items: flex-start !important;
    }
  }

  .patient-profile-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;

    .patient-identity-cell {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      min-width: 0;
      flex: 1;

      .avatar-holder {
        position: relative;
        width: 48px;
        height: 48px;
        flex-shrink: 0;
        margin-top: 2px;

        .avatar-photo {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid #e2e8f0;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: var(--unity-surface-soft);
          border: 1.5px solid var(--unity-border);
          display: flex;
          align-items: center;
          justify-content: center;

          .avatar-initial {
            font-size: 1.05rem;
            font-weight: 800;
            color: var(--unity-primary);
          }
        }

        .status-dot {
          position: absolute;
          bottom: 0;
          inset-inline-end: 0;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 2px solid #ffffff;

          &.online {
            background: var(--unity-accent);
          }
        }
      }

      .patient-details {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;

        .name-status-line {
          display: flex;
          align-items: center;
          gap: 6px;

          .patient-name {
            margin: 0;
            font-size: 0.92rem;
            font-weight: 600;
            color: var(--unity-text-main);
          }

          .inline-status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            flex-shrink: 0;

            &.online {
              background: var(--unity-accent);
            }
          }
        }

        .sub-info-line {
          margin: 0;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          font-size: 0.78rem;
          color: var(--unity-text-muted);
          font-weight: 600;

          .dot-separator {
            opacity: 0.5;
          }

          .patient-phone-tag {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            unicode-bidi: isolate;

            i {
              font-size: 0.72rem;
              color: var(--unity-primary);
            }
          }
        }

        .last-visit-line {
          margin: 2px 0 0;
          font-size: 0.74rem;
          color: var(--unity-text-dim);
        }
      }
    }

    .patient-controls-cell {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;

      .gear-menu-wrapper {
        position: relative;
        display: inline-flex;
      }

      .btn-gear-action {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        background: var(--unity-surface);
        border: 1.5px solid var(--unity-border);
        color: var(--unity-text-muted);
        font-size: 0.92rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.22s ease;

        i {
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }

        &:hover,
        &.is-active {
          background: var(--unity-primary-light);
          border-color: var(--unity-primary);
          color: var(--unity-primary);

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            background: rgba(var(--unity-accent-rgb), 0.14);
            border-color: var(--unity-accent);
            color: var(--unity-accent-light);
          }

          i {
            transform: rotate(60deg);
          }
        }

        &:active {
          transform: scale(0.94);
        }
      }
    }
  }

  .gear-dropdown-menu {
    position: absolute;
    top: calc(100% + 8px);
    min-width: 220px;
    background: var(--unity-surface);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--unity-border, rgba(226, 232, 240, 0.95));
    border-radius: 18px;
    box-shadow:
      0 16px 36px -4px rgba(15, 23, 42, 0.12),
      0 6px 14px -2px rgba(15, 23, 42, 0.06);
    padding: 7px;
    z-index: 70;
    display: flex;
    flex-direction: column;
    gap: 3px;

    :global([data-theme='dark']) &,
    :global(html.dark) & {
      background: #111827;
      border-color: #374151;
      box-shadow: 0 16px 36px -4px rgba(0, 0, 0, 0.6), 0 6px 14px -2px rgba(0, 0, 0, 0.4);
    }

    &.dropdown-rtl {
      left: 0 !important;
      right: auto !important;
      direction: rtl !important;
      text-align: right !important;
      transform-origin: top left;

      .dropdown-menu-item {
        text-align: right !important;
      }
    }

    &.dropdown-ltr {
      right: 0 !important;
      left: auto !important;
      direction: ltr !important;
      text-align: left !important;
      transform-origin: top right;

      .dropdown-menu-item {
        text-align: left !important;
      }
    }

    .dropdown-menu-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 10px;
      border: none;
      background: transparent;
      border-radius: 12px;
      color: var(--unity-text-main);
      cursor: pointer;
      width: 100%;
      text-align: inherit;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

      .item-icon-pill {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: transform 0.2s ease;

        i {
          font-size: 0.95rem;
        }

        &.icon-file {
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          border: 1px solid var(--unity-primary-tint);
        }

        &.icon-book {
          background: #f0f9ff;
          color: #0284c7;
          border: 1px solid #bae6fd;
        }

        &.icon-edit {
          background: #fffbeb;
          color: #d97706;
          border: 1px solid #fde68a;
        }
      }

      .item-title {
        font-size: 0.86rem;
        font-weight: 700;
        color: var(--unity-text-main);
        white-space: nowrap;
        flex: 1;
      }

      .item-chevron {
        font-size: 0.7rem;
        color: #94a3b8;
        opacity: 0.5;
        transition: all 0.2s ease;
      }

      &:hover,
      &:active {
        background: var(--unity-surface-soft, rgba(241, 245, 249, 0.8));

        .item-icon-pill {
          transform: scale(1.06);
        }

        .item-title {
          color: var(--unity-primary);
        }

        .item-chevron {
          opacity: 1;
          color: var(--unity-primary);
        }
      }
    }

    .dropdown-menu-divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--unity-border, rgba(226, 232, 240, 0.8)), transparent);
      margin: 2px 8px;
    }
  }
}

.dropdown-anim-enter-active {
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.dropdown-anim-leave-active {
  transition: all 0.15s cubic-bezier(0.4, 0, 1, 1);
}

.dropdown-anim-enter-from,
.dropdown-anim-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}
</style>
