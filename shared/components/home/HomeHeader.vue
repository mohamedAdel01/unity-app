<template>
  <header class="app-header">
    <div class="user-greeting-box">
      <div class="user-avatar-wrap">
        <img 
          v-if="hasUserPhoto"
          :src="resolvedPhotoUrl" 
          alt="User Avatar"
        />
        <div v-else class="user-avatar-initial">
          <span>{{ getUserInitial(currentUser?.name) }}</span>
        </div>
        <span class="online-indicator"></span>
      </div>
      <div class="user-details">
        <h2 class="greeting-name">
          <span class="greeting-prefix">{{ t('Welcome,') }}</span>
          <span class="greeting-user">{{ currentUser?.name || t('Guest') }}</span>
        </h2>
      </div>
    </div>

    <div class="header-action-buttons">
      <!-- Single Active Flag Language Switcher -->
      <button
        type="button"
        class="header-lang-pill"
        :class="{ 'is-switching': isSwitching }"
        :title="locale === 'ar' ? 'Switch to English' : 'التبديل للعربية'"
        :aria-label="locale === 'ar' ? 'عربي' : 'English'"
        @click="toggleLocale"
      >
        <Transition name="lang-flip" mode="out-in">
          <span :key="locale" class="lang-pill-inner">
            <!-- Egypt Flag SVG when Arabic -->
            <svg v-if="locale === 'ar'" viewBox="0 0 32 24" class="flag-svg" aria-hidden="true">
              <rect width="32" height="8" y="0" fill="#CE1126" />
              <rect width="32" height="8" y="8" fill="#FFFFFF" />
              <rect width="32" height="8" y="16" fill="#000000" />
              <circle cx="16" cy="12" r="2.2" fill="#C09300" />
            </svg>

            <!-- US Flag SVG when English -->
            <svg v-else viewBox="0 0 32 24" class="flag-svg" aria-hidden="true">
              <rect width="32" height="24" fill="#B22234" />
              <rect width="32" height="2.4" y="2.4" fill="#FFFFFF" />
              <rect width="32" height="2.4" y="7.2" fill="#FFFFFF" />
              <rect width="32" height="2.4" y="12" fill="#FFFFFF" />
              <rect width="32" height="2.4" y="16.8" fill="#FFFFFF" />
              <rect width="32" height="2.4" y="21.6" fill="#FFFFFF" />
              <rect width="14" height="13" x="0" y="0" fill="#3C3B6E" />
            </svg>

            <span class="lang-label">{{ locale === 'ar' ? 'عربي' : 'English' }}</span>
          </span>
        </Transition>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed } from 'vue';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useI18n } from '@shared/composables/useI18n';
import { isUserUploadedPhoto, resolveAvatarUrl, getUserInitial } from '@shared/composables/useUserAvatar';

const api = useUnityApi();
const { t, locale, setLocale } = useI18n();

// 2. Data (refs, reactive state)
const isSwitching = ref(false);

// 3. Computed (computed properties)
const currentUser = computed(() => api.currentUser.value);

const hasUserPhoto = computed(() => isUserUploadedPhoto(currentUser.value?.avatar));

const resolvedPhotoUrl = computed(() => resolveAvatarUrl(currentUser.value?.avatar));

// 4. Methods (functions, handlers)
const toggleLocale = () => {
  isSwitching.value = true;
  setLocale(locale.value === 'ar' ? 'en' : 'ar');
  setTimeout(() => {
    isSwitching.value = false;
  }, 320);
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .user-greeting-box {
    display: flex;
    align-items: center;
    gap: 10px;

    .user-avatar-wrap {
      position: relative;
      width: 36px;
      height: 36px;

      img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
      }

      .user-avatar-initial {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.9rem;
      }

      .online-indicator {
        position: absolute;
        bottom: 0;
        inset-inline-start: 0;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--unity-accent);
        border: 2px solid var(--unity-surface);
      }
    }

    .user-details {
      display: flex;
      flex-direction: column;
      justify-content: center;

      .greeting-name {
        font-size: 0.8rem;
        margin: 0;
        line-height: 1.3;
        display: inline-flex;
        align-items: center;
        gap: 4px;

        .greeting-prefix {
          font-weight: 400;
          color: var(--unity-text-muted);
        }

        .greeting-user {
          font-weight: 600;
          color: var(--unity-text-main);
        }
      }
    }
  }

  .header-action-buttons {
    display: flex;
    align-items: center;
    gap: 8px;

    .header-lang-pill {
      height: 32px;
      padding: 0 9px;
      border-radius: 999px;
      background: var(--unity-surface);
      border: 1px solid var(--unity-border);
      color: var(--unity-text-main);
      display: inline-flex;
      align-items: center;
      cursor: pointer;
      overflow: hidden;
      box-shadow: var(--unity-shadow-subtle);
      transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.24s ease;

      .lang-pill-inner {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .flag-svg {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        object-fit: cover;
        display: block;
        flex-shrink: 0;
        border: 1px solid var(--unity-border);
      }

      .lang-label {
        font-size: 0.72rem;
        font-weight: 600;
        line-height: 1;
        white-space: nowrap;
      }

      &:hover {
        background: var(--unity-primary-light);
        color: var(--unity-primary);
        border-color: var(--unity-primary-tint);
      }

      &:active {
        transform: scale(0.93);
      }

      &.is-switching {
        border-color: var(--unity-primary);
        box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.14);
      }
    }
  }
}

.lang-flip-enter-active,
.lang-flip-leave-active {
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

.lang-flip-enter-from {
  opacity: 0;
  transform: translateY(-7px) scale(0.9);
}

.lang-flip-leave-to {
  opacity: 0;
  transform: translateY(7px) scale(0.9);
}
</style>
