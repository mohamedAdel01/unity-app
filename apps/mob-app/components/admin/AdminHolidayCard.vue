<template>
  <div class="admin-holiday-card-wrapper">
    <div class="admin-holiday-card" :class="{ 'is-inactive': !holiday.is_active }">
      <!-- Top Floating Badges Bar -->
      <div class="card-floating-badges-bar">
        <span class="floating-badge badge-scope" :class="`scope-${holiday.scope}`">
          <i :class="scopeIcon"></i>
          <span>{{ scopeLabel }}</span>
        </span>

        <span
          class="floating-badge badge-status"
          :class="holiday.is_active ? 'status-active' : 'status-inactive'"
        >
          <span class="dot"></span>
          <span>{{ holiday.is_active ? t('Active') : t('Inactive') }}</span>
        </span>
      </div>

      <div class="card-body">
        <div class="target-title-row">
          <h4>{{ targetTitle }}</h4>
          <span class="date-range-pill" dir="ltr">
            <i class="pi pi-calendar"></i>
            {{ holiday.start_date }} → {{ holiday.end_date }}
          </span>
        </div>

        <p class="holiday-message">
          {{ isRtl ? (holiday.message_ar || holiday.message_en) : (holiday.message_en || holiday.message_ar) }}
        </p>

        <div class="card-actions-row">
          <button
            type="button"
            class="action-icon-btn btn-edit"
            :title="t('Edit')"
            @click="emit('edit', holiday)"
          >
            <i class="pi pi-pencil"></i>
          </button>

          <button
            type="button"
            class="action-icon-btn btn-toggle"
            :title="holiday.is_active ? t('Deactivate') : t('Activate')"
            @click="emit('toggle', holiday)"
          >
            <i :class="holiday.is_active ? 'pi pi-pause' : 'pi pi-play'"></i>
          </button>

          <button
            type="button"
            class="action-icon-btn btn-delete"
            :title="t('Delete')"
            @click="emit('delete', holiday)"
          >
            <i class="pi pi-trash"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useI18n } from '@shared/composables/useI18n';

const props = defineProps<{
  holiday: any;
}>();

const emit = defineEmits<{
  (e: 'edit', holiday: any): void;
  (e: 'toggle', holiday: any): void;
  (e: 'delete', holiday: any): void;
}>();

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const scopeLabel = computed(() => {
  if (props.holiday?.scope === 'hospital') return t('Hospital');
  if (props.holiday?.scope === 'clinic') return t('Clinic');
  return t('Doctor');
});

const scopeIcon = computed(() => {
  if (props.holiday?.scope === 'hospital') return 'pi pi-building';
  if (props.holiday?.scope === 'clinic') return 'pi pi-sitemap';
  return 'pi pi-user';
});

const targetTitle = computed(() => {
  if (props.holiday?.scope === 'hospital') return t('Entire Hospital');
  if (props.holiday?.scope === 'clinic') {
    const c = props.holiday?.clinic;
    return isRtl.value ? (c?.name_ar || c?.name_en || t('Clinic')) : (c?.name_en || c?.name_ar || t('Clinic'));
  }
  const d = props.holiday?.doctor;
  return isRtl.value ? (d?.name_ar || d?.name_en || t('Doctor')) : (d?.name_en || d?.name_ar || t('Doctor'));
});

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-holiday-card-wrapper {
  padding-top: 14px;
}

.admin-holiday-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 20px;
  padding: 24px 16px 14px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
  position: relative;

  &.is-inactive {
    opacity: 0.65;
  }

  .card-floating-badges-bar {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    z-index: 5;

    .floating-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      height: 21px;
      padding: 0 7px;
      border-radius: 9999px;
      font-size: 0.62rem;
      font-weight: 600;
      white-space: nowrap;

      i {
        font-size: 0.64rem;
        opacity: 0.85;
      }

      .dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
      }

      &.badge-scope {
        &.scope-hospital {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }
        &.scope-clinic {
          background: #fffbeb;
          color: #d97706;
          border: 1px solid #fde68a;
        }
        &.scope-doctor {
          background: #e0f2fe;
          color: #0284c7;
          border: 1px solid #bae6fd;
        }
      }

      &.badge-status {
        &.status-active {
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          border: 1px solid var(--unity-primary-tint);
          .dot { background: var(--unity-primary); }
        }
        &.status-inactive {
          background: var(--unity-bg);
          color: var(--unity-text-dim);
          border: 1px solid var(--unity-border);
          .dot { background: #94a3b8; }
        }
      }
    }
  }

  .card-body {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .target-title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;

      h4 {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--unity-text-main);
      }

      .date-range-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.74rem;
        font-weight: 700;
        color: var(--unity-text-muted);
        background: var(--unity-bg);
        padding: 4px 10px;
        border-radius: 8px;
      }
    }

    .holiday-message {
      margin: 0;
      font-size: 0.84rem;
      color: var(--unity-text-main);
      line-height: 1.45;
    }

    .card-actions-row {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      padding-top: 6px;
      border-top: 1px solid var(--unity-border-light);

      .action-icon-btn {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        border: 1.5px solid var(--unity-border);
        background: var(--unity-surface);
        color: var(--unity-text-muted);
        font-size: 0.88rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        &.btn-delete {
          color: #ef4444;
          border-color: #fecaca;
          background: #fef2f2;
        }
      }
    }
  }
}
</style>
