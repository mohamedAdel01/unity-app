<template>
  <div class="admin-user-card-wrapper">
    <div class="admin-user-card">
      <!-- Top Floating Badges Bar (Half in, half out) -->
      <div class="card-floating-badges-bar">
        <span
          class="floating-badge badge-role"
          :class="[`role-${user.role}`, { 'is-clickable': canChangeRole }]"
          :title="canChangeRole ? t('Change Role') : ''"
          @click.stop="canChangeRole && emit('change-role', user)"
        >
          <i :class="roleIcon"></i>
          <span>{{ roleLabel }}</span>
          <i v-if="canChangeRole" class="pi pi-chevron-down pill-chevron"></i>
        </span>

        <span
          class="floating-badge badge-status"
          :class="user.is_active ? 'status-active' : 'status-inactive'"
        >
          <span class="dot"></span>
          <span>{{ user.is_active ? t('Active') : t('Inactive') }}</span>
        </span>
      </div>

      <!-- Card Header Row -->
      <div class="card-header-bar">
        <div class="user-main-cell">
          <div class="avatar-holder">
            <img
              v-if="user.avatar"
              :src="user.avatar"
              :alt="user.name"
              class="avatar-photo"
            />
            <div v-else class="avatar-placeholder">
              <span>{{ userInitial }}</span>
            </div>
          </div>

          <div class="user-details">
            <h4 class="user-name">{{ user.name || t('Unnamed User') }}</h4>
            <p v-if="user.phone" class="phone-sub-line ltr-text">{{ user.phone }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useI18n } from '@shared/composables/useI18n';

const props = withDefaults(
  defineProps<{
    user: any;
    adminCount?: number;
  }>(),
  {
    adminCount: 1,
  }
);

const emit = defineEmits<{
  (e: 'change-role', user: any): void;
}>();

const { t } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const canChangeRole = computed(() => {
  if (props.user?.role === 'doctor') return false;
  if (props.user?.role === 'admin' && props.adminCount <= 1) return false;
  return true;
});
const userInitial = computed(() => {
  const name = props.user?.name || '';
  return name ? name.trim().charAt(0).toUpperCase() : 'U';
});

const roleLabel = computed(() => {
  switch (props.user?.role) {
    case 'admin':
      return t('Admin');
    case 'receptionist':
      return t('Receptionist');
    case 'doctor':
      return t('Doctor');
    default:
      return t('Patient');
  }
});

const roleIcon = computed(() => {
  switch (props.user?.role) {
    case 'admin':
      return 'pi pi-shield';
    case 'receptionist':
      return 'pi pi-desktop';
    case 'doctor':
      return 'pi pi-user-plus';
    default:
      return 'pi pi-user';
  }
});

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-user-card-wrapper {
  padding-top: 14px;
}

.admin-user-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 20px;
  padding: 26px 16px 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  position: relative;

  // Top Floating Badges Bar (Half in, half out)
  .card-floating-badges-bar {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    z-index: 5;

    .floating-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 12px;
      border-radius: 9999px;
      font-size: 0.76rem;
      font-weight: 800;
      line-height: 1;
      white-space: nowrap;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);

      i {
        font-size: 0.8rem;
      }

      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .pill-chevron {
        font-size: 0.68rem;
        margin-inline-start: 2px;
        opacity: 0.75;
      }

      &.is-clickable {
        cursor: pointer;
        user-select: none;

        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
        }

        &:active {
          transform: translateY(0) scale(0.97);
        }
      }

      &.badge-role {
        &.role-admin {
          background: #f5f3ff;
          color: #7c3aed;
          border: 1px solid #ddd6fe;
        }

        &.role-receptionist {
          background: #e0f2fe;
          color: #0284c7;
          border: 1px solid #bae6fd;
        }

        &.role-doctor {
          background: #ecfdf5;
          color: #059669;
          border: 1px solid #a7f3d0;
        }

        &.role-patient {
          background: var(--unity-surface);
          color: var(--unity-text-main);
          border: 1px solid var(--unity-border);
        }
      }

      &.badge-status {
        &.status-active {
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          border: 1px solid var(--unity-primary-tint);

          .dot {
            background: var(--unity-primary);
          }
        }

        &.status-inactive {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;

          .dot {
            background: #dc2626;
          }
        }
      }
    }
  }

  .card-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;

    .user-main-cell {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      min-width: 0;

      .avatar-holder {
        width: 46px;
        height: 46px;
        flex-shrink: 0;

        .avatar-photo {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid var(--unity-border);
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: var(--unity-bg);
          border: 1.5px solid var(--unity-border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--unity-text-muted);
        }
      }

      .user-details {
        display: flex;
        flex-direction: column;
        text-align: start;
        min-width: 0;

        .user-name {
          margin: 0;
          font-size: 0.96rem;
          font-weight: 800;
          color: var(--unity-text-main);
        }

        .phone-sub-line {
          margin: 2px 0 0;
          font-size: 0.75rem;
          color: var(--unity-text-dim);
          font-weight: 600;
          direction: ltr;
          text-align: start;
          unicode-bidi: isolate;
        }
      }
    }
  }
}
</style>
