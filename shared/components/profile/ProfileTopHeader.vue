<template>
  <header class="profile-top-header">
    <div class="user-avatar-btn" @click="router.push('/profile')">
      <img 
        v-if="hasUserPhoto"
        :src="resolvedPhotoUrl" 
        alt="Avatar" 
      />
      <div v-else class="header-avatar-initial">
        <span>{{ getUserInitial(user?.name) }}</span>
      </div>
    </div>

    <div class="title-with-badge">
      <span class="care-badge">
        <i class="pi pi-plus"></i>
        <span>{{ t('Sehaty Care') }}</span>
      </span>
      <h3 class="page-title">{{ t('Profile & Settings') }}</h3>
    </div>

    <div class="header-end-actions">
      <img src="/logo-small.webp" alt="Unity" class="header-unity-mark" />
      <button class="notif-btn" aria-label="Notifications" @click="bookingModal.openNotifications">
        <i class="pi pi-bell"></i>
        <span v-if="hasUnread" class="notif-dot"></span>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useNotifications } from '@shared/composables/useNotifications';
import { isUserUploadedPhoto, resolveAvatarUrl, getUserInitial } from '@shared/composables/useUserAvatar';

const props = defineProps<{
  user?: any;
}>();

const router = useRouter();

const { t } = useI18n();

const bookingModal = useBookingModal();
const { hasUnread } = useNotifications();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const hasUserPhoto = computed(() => isUserUploadedPhoto(props.user?.avatar));

const resolvedPhotoUrl = computed(() => resolveAvatarUrl(props.user?.avatar));

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.profile-top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0 12px;

  .header-end-actions {
    display: flex;
    align-items: center;
    gap: 8px;

    .header-unity-mark {
      width: 24px;
      height: 24px;
      border-radius: 7px;
      object-fit: cover;
      flex-shrink: 0;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
    }
  }

  .user-avatar-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px solid var(--unity-border);
    cursor: pointer;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .header-avatar-initial {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.95rem;
    }
  }

  .title-with-badge {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;

    .care-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 12px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
      font-size: 0.68rem;
      font-weight: 600;

      i {
        font-size: 0.65rem;
      }
    }

    .page-title {
      font-size: 1.08rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }
  }

  .notif-btn {
    position: relative;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--unity-surface);
    border: 1px solid var(--unity-border);
    color: var(--unity-text-main);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1rem;
    box-shadow: var(--unity-shadow-subtle);

    .notif-dot {
      position: absolute;
      top: 9px;
      inset-inline-end: 9px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
      border: 1.5px solid #fff;
    }
  }
}
</style>
