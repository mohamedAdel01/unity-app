<template>
  <Teleport to="body">
    <div v-if="isOpen" class="bulk-modal-backdrop" :dir="isRtl ? 'rtl' : 'ltr'" @click="close">
      <div class="bulk-modal-sheet" @click.stop>
        <!-- Header -->
        <div class="bulk-modal-header">
          <div class="header-title">
            <div class="header-icon">
              <i class="pi pi-calendar-plus"></i>
            </div>
            <div>
              <h4>{{ t('Add Bulk Shift') }}</h4>
              <p>{{ t('Select days and time to add at once') }}</p>
            </div>
          </div>
          <button type="button" class="btn-close" :aria-label="t('Close')" @click="close">
            <i class="pi pi-times"></i>
          </button>
        </div>

        <!-- Body -->
        <div class="bulk-modal-body">
          <!-- 1. Types Multi-Select (Doctors only) -->
          <div v-if="showTypes" class="bulk-section">
            <div class="section-head">
              <label class="section-label">{{ t('Consultation Types') }}</label>
              <button type="button" class="btn-select-toggle" @click="toggleAllTypes">
                {{ selectedTypes.length === typeOptions.length ? t('Clear') : t('Select All') }}
              </button>
            </div>
            <div class="chips-grid">
              <button
                v-for="opt in typeOptions"
                :key="opt.key"
                type="button"
                class="select-chip"
                :class="{ active: selectedTypes.includes(opt.key) }"
                @click="toggleType(opt.key)"
              >
                <i :class="opt.icon"></i>
                <span>{{ t(opt.label) }}</span>
                <i v-if="selectedTypes.includes(opt.key)" class="pi pi-check check-mark"></i>
              </button>
            </div>
          </div>

          <!-- 2. Days Multi-Select -->
          <div class="bulk-section">
            <div class="section-head">
              <label class="section-label">{{ t('Days') }}</label>
              <button type="button" class="btn-select-toggle" @click="toggleAllDays">
                {{ selectedDays.length === weekDays.length ? t('Clear') : t('Select All') }}
              </button>
            </div>
            <div class="chips-grid">
              <button
                v-for="day in weekDays"
                :key="day.key"
                type="button"
                class="select-chip"
                :class="{ active: selectedDays.includes(day.key) }"
                @click="toggleDay(day.key)"
              >
                <span>{{ t(day.label) }}</span>
                <i v-if="selectedDays.includes(day.key)" class="pi pi-check check-mark"></i>
              </button>
            </div>
          </div>

          <!-- 3. Time Range -->
          <div class="bulk-section">
            <label class="section-label">{{ t('Working Hours') }}</label>
            <div class="time-row">
              <div class="time-col">
                <label>{{ t('Start Time') }}</label>
                <AppTimePicker v-model="startTime" :title="t('Start Time')" />
              </div>
              <div class="time-col">
                <label>{{ t('End Time') }}</label>
                <AppTimePicker v-model="endTime" :title="t('End Time')" />
              </div>
            </div>
            <div v-if="isTimeInvalid" class="time-error">
              <i class="pi pi-exclamation-triangle"></i>
              <span>{{ t('End time must be after start time') }}</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="bulk-modal-footer">
          <button type="button" class="btn-cancel" @click="close">
            {{ t('Cancel') }}
          </button>
          <button type="button" class="btn-apply" :disabled="!canApply" @click="applyBulk">
            <i class="pi pi-check"></i>
            <span>{{ t('OK') }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import AppTimePicker from '@shared/components/common/AppTimePicker.vue';

type ScheduleType = 'clinic' | 'home' | 'online';

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    showTypes?: boolean;
    defaultType?: ScheduleType;
  }>(),
  {
    showTypes: false,
    defaultType: 'clinic',
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'apply', payload: { types: ScheduleType[]; days: string[]; start_time: string; end_time: string }): void;
}>();

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)
const typeOptions: Array<{ key: ScheduleType; label: string; icon: string }> = [
  { key: 'clinic', label: 'Clinic', icon: 'pi pi-building' },
  { key: 'home', label: 'Home Care', icon: 'pi pi-home' },
  { key: 'online', label: 'Online Care', icon: 'pi pi-video' },
];

const weekDays = [
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' },
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
];

const selectedTypes = ref<ScheduleType[]>(['clinic']);
const selectedDays = ref<string[]>(['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday']);
const startTime = ref('09:00');
const endTime = ref('17:00');

// 3. Computed (computed properties)
const timeToMinutes = (val: string) => {
  const [h, m] = String(val || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const isTimeInvalid = computed(() => {
  return timeToMinutes(endTime.value) <= timeToMinutes(startTime.value);
});

const canApply = computed(() => {
  if (props.showTypes && selectedTypes.value.length === 0) return false;
  if (selectedDays.value.length === 0) return false;
  return !isTimeInvalid.value;
});

// 4. Methods (functions, handlers)
const close = () => {
  emit('close');
};

const toggleType = (key: ScheduleType) => {
  const idx = selectedTypes.value.indexOf(key);
  if (idx >= 0) {
    selectedTypes.value.splice(idx, 1);
  } else {
    selectedTypes.value.push(key);
  }
};

const toggleAllTypes = () => {
  if (selectedTypes.value.length === typeOptions.length) {
    selectedTypes.value = [];
  } else {
    selectedTypes.value = typeOptions.map((o) => o.key);
  }
};

const toggleDay = (key: string) => {
  const idx = selectedDays.value.indexOf(key);
  if (idx >= 0) {
    selectedDays.value.splice(idx, 1);
  } else {
    selectedDays.value.push(key);
  }
};

const toggleAllDays = () => {
  if (selectedDays.value.length === weekDays.length) {
    selectedDays.value = [];
  } else {
    selectedDays.value = weekDays.map((d) => d.key);
  }
};

const applyBulk = () => {
  if (!canApply.value) return;
  emit('apply', {
    types: props.showTypes ? [...selectedTypes.value] : ['clinic'],
    days: [...selectedDays.value],
    start_time: startTime.value,
    end_time: endTime.value,
  });
  close();
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      selectedTypes.value = props.showTypes ? [props.defaultType || 'clinic'] : ['clinic'];
      selectedDays.value = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday'];
      startTime.value = '09:00';
      endTime.value = '17:00';
    }
  }
);

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.bulk-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 160;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.bulk-modal-sheet {
  width: 100%;
  max-width: 420px;
  max-height: 88dvh;
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 22px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.bulk-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--unity-border);
  flex-shrink: 0;

  .header-title {
    display: flex;
    align-items: center;
    gap: 10px;

    .header-icon {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      flex-shrink: 0;
    }

    h4 {
      margin: 0;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }

    p {
      margin: 2px 0 0;
      font-size: 0.72rem;
      color: var(--unity-text-muted);
    }
  }

  .btn-close {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
  }
}

.bulk-modal-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.bulk-section {
  display: flex;
  flex-direction: column;
  gap: 8px;

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .section-label {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--unity-text-main);
  }

  .btn-select-toggle {
    border: none;
    background: transparent;
    color: var(--unity-primary);
    font-size: 0.74rem;
    font-weight: 600;
    cursor: pointer;
    padding: 2px 4px;
  }

  .chips-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .select-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 32px;
    padding: 0 11px;
    border-radius: 999px;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-muted);
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.18s ease;

    .check-mark {
      font-size: 0.68rem;
    }

    &.active {
      background: var(--unity-primary-light);
      border-color: var(--unity-primary);
      color: var(--unity-primary);
    }
  }

  .time-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;

    .time-col {
      display: flex;
      flex-direction: column;
      gap: 4px;

      label {
        font-size: 0.74rem;
        font-weight: 600;
        color: var(--unity-text-muted);
      }
    }
  }

  .time-error {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.74rem;
    color: #ef4444;
    font-weight: 600;
  }
}

.bulk-modal-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px calc(env(safe-area-inset-bottom, 0px) + 12px);
  border-top: 1px solid var(--unity-border);
  background: var(--unity-surface);
  flex-shrink: 0;

  .btn-cancel {
    flex: 1;
    height: 40px;
    border-radius: 12px;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
  }

  .btn-apply {
    flex: 1.5;
    height: 40px;
    border-radius: 12px;
    border: none;
    background: var(--unity-primary);
    color: #ffffff;
    font-size: 0.84rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}
</style>
