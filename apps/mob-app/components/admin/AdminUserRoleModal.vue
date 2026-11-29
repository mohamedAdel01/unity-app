<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="isOpen" class="role-modal-backdrop" @click="emit('close')">
        <div class="role-modal-card" @click.stop>
          <div class="modal-head">
            <div class="head-title">
              <i class="pi pi-user-edit"></i>
              <h4>{{ t('Assign User Role') }}</h4>
            </div>
            <button type="button" class="close-btn" @click="emit('close')">
              <i class="pi pi-times"></i>
            </button>
          </div>

          <div v-if="user" class="user-preview-box">
            <strong>{{ user.name || t('Unnamed User') }}</strong>
            <span v-if="user.phone" dir="ltr">{{ user.phone }}</span>
          </div>

          <div class="roles-grid">
            <button
              v-for="option in roleOptions"
              :key="option.value"
              type="button"
              class="role-option-btn"
              :class="{ selected: selectedRole === option.value }"
              @click="selectedRole = option.value"
            >
              <div class="opt-icon">
                <i :class="option.icon"></i>
              </div>
              <div class="opt-info">
                <strong>{{ option.label }}</strong>
                <small>{{ option.desc }}</small>
              </div>
              <i v-if="selectedRole === option.value" class="pi pi-check-circle check-mark"></i>
            </button>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-cancel" :disabled="loading" @click="emit('close')">
              {{ t('Cancel') }}
            </button>
            <button
              type="button"
              class="btn-save"
              :disabled="loading || !selectedRole || selectedRole === user?.role"
              @click="onSave"
            >
              <i v-if="loading" class="pi pi-spin pi-spinner"></i>
              <span v-else>{{ t('Save Role') }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch } from 'vue';
import { useI18n } from '@shared/composables/useI18n';

const props = defineProps<{
  isOpen: boolean;
  user: any;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', role: 'admin' | 'receptionist' | 'patient'): void;
}>();

const { t } = useI18n();

// 2. Data (refs, reactive state)
const selectedRole = ref<'admin' | 'receptionist' | 'patient'>('patient');

// 3. Computed (computed properties)
const roleOptions = computed(() => [
  {
    value: 'admin' as const,
    label: t('Admin'),
    desc: t('Full system management and permissions'),
    icon: 'pi pi-shield',
  },
  {
    value: 'receptionist' as const,
    label: t('Receptionist'),
    desc: t('Manage bookings, patients & front desk'),
    icon: 'pi pi-desktop',
  },
  {
    value: 'patient' as const,
    label: t('Patient'),
    desc: t('Standard patient account'),
    icon: 'pi pi-user',
  },
]);

// 4. Methods (functions, handlers)
const onSave = () => {
  if (!selectedRole.value) return;
  emit('save', selectedRole.value);
};

// 5. Watches (watch, watchEffect)
watch(
  () => [props.isOpen, props.user],
  ([open]) => {
    if (open && props.user?.role) {
      selectedRole.value = props.user.role;
    }
  },
  { immediate: true }
);

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.role-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.role-modal-card {
  width: 100%;
  max-width: 420px;
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);

  .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .head-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--unity-primary);

      h4 {
        margin: 0;
        font-size: 0.98rem;
        font-weight: 800;
        color: var(--unity-text-main);
      }
    }

    .close-btn {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-main);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
  }

  .user-preview-box {
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--unity-bg);
    border: 1px solid var(--unity-border-subtle);
    display: flex;
    flex-direction: column;
    gap: 2px;

    strong {
      font-size: 0.88rem;
      color: var(--unity-text-main);
    }

    span {
      font-size: 0.76rem;
      color: var(--unity-text-dim);
    }
  }

  .roles-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .role-option-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-bg);
      text-align: start;
      cursor: pointer;
      transition: all 0.15s;

      .opt-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: var(--unity-surface);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .opt-info {
        flex: 1;
        display: flex;
        flex-direction: column;

        strong {
          font-size: 0.84rem;
          color: var(--unity-text-main);
        }

        small {
          font-size: 0.72rem;
          color: var(--unity-text-dim);
        }
      }

      .check-mark {
        color: var(--unity-primary);
        font-size: 1rem;
      }

      &.selected {
        border-color: var(--unity-primary);
        background: rgba(4, 120, 87, 0.08);
      }
    }
  }

  .modal-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;

    button {
      flex: 1;
      height: 44px;
      border-radius: 12px;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-cancel {
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      color: var(--unity-text-main);
    }

    .btn-save {
      background: var(--unity-primary);
      border: none;
      color: #ffffff;

      &:disabled {
        opacity: 0.48;
        cursor: not-allowed;
        pointer-events: none;
        background: var(--unity-surface-muted, #f1f5f9);
        color: var(--unity-text-dim, #94a3b8);
      }
    }
  }
}
</style>
