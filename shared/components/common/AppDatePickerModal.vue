<template>
  <div class="app-date-picker-root">
    <!-- Trigger Shell (looks like an input field) -->
    <button 
      type="button" 
      class="date-trigger-shell"
      :class="{ 'has-value': !!modelValue, 'is-open': isOpen }"
      @click="openPicker"
    >
      <i class="pi pi-calendar field-icon"></i>
      <span class="date-display-text">{{ formattedDisplay }}</span>
      <button
        v-if="clearable && modelValue"
        type="button"
        class="clear-date-btn"
        :aria-label="t('Clear')"
        @click.stop="clearDate"
      >
        <i class="pi pi-times"></i>
      </button>
      <i v-else class="pi pi-chevron-down chevron-icon"></i>
    </button>

    <!-- Modal Dialog (Rendered in Teleport or within frame) -->
    <Teleport to="body">
      <Transition name="fade-modal">
        <div v-if="isOpen" class="date-picker-backdrop" @click.self="closePicker">
          <div class="date-picker-sheet">
            <!-- Sheet Header -->
            <div class="sheet-header">
              <div class="title-wrap">
                <i class="pi pi-calendar-plus header-icon"></i>
                <div>
                  <h5>{{ title || (t('Select Date of Birth')) }}</h5>
                  <small>{{ formattedDisplay }}</small>
                </div>
              </div>
              <button type="button" class="close-sheet-btn" @click="closePicker">
                <i class="pi pi-times"></i>
              </button>
            </div>

            <!-- Quick Selector Header (Year & Month Jump) -->
            <div class="selection-nav-bar">
              <!-- Year Selector Dropdown/Button -->
              <div class="nav-segment">
                <label>{{ t('Year') }}</label>
                <select v-model="selectedYear" class="styled-select" @change="onMonthOrYearChange">
                  <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>

              <!-- Month Selector Dropdown/Button -->
              <div class="nav-segment">
                <label>{{ t('Month') }}</label>
                <select v-model="selectedMonth" class="styled-select" @change="onMonthOrYearChange">
                  <option v-for="(m, idx) in monthNames" :key="idx" :value="idx">
                    {{ m }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Calendar Days Grid -->
            <div class="calendar-grid-card">
              <!-- Weekday Headers -->
              <div class="weekdays-row">
                <span v-for="(dayName, dIdx) in weekDayHeaders" :key="dIdx" class="weekday-name">
                  {{ dayName }}
                </span>
              </div>

              <!-- Days of Month -->
              <div class="days-matrix">
                <!-- Blank padding days for start of month -->
                <div 
                  v-for="blank in startBlankDays" 
                  :key="`blank-${blank}`" 
                  class="day-cell is-blank"
                ></div>

                <!-- Actual Days -->
                <button 
                  v-for="d in daysInMonth" 
                  :key="`day-${d}`" 
                  type="button" 
                  class="day-cell day-btn"
                  :disabled="isDayDisabled(d)"
                  :class="{ 
                    'is-selected': selectedDay === d && !isDayDisabled(d),
                    'is-today': isToday(d),
                    'is-disabled': isDayDisabled(d)
                  }"
                  @click="!isDayDisabled(d) && (selectedDay = d)"
                >
                  <span>{{ d }}</span>
                </button>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="sheet-actions">
              <button type="button" class="confirm-btn" :disabled="isDayDisabled(selectedDay)" @click="confirmDate">
                <i class="pi pi-check"></i>
                <span>{{ t('Confirm Date') }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';

const props = withDefaults(defineProps<{
  modelValue?: string;
  title?: string;
  placeholder?: string;
  clearable?: boolean;
  minDate?: string;
  minYear?: number;
  maxYear?: number;
}>(), {
  modelValue: '1995-05-15',
  placeholder: '',
  clearable: false,
  minDate: '',
  minYear: 1935,
  maxYear: () => new Date().getFullYear(),
});

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void;
}>();

const { t } = useI18n();

// 2. Data (refs, reactive state)
const isOpen = ref(false);

const monthNamesAr = [
  'يناير (01)', 'فبراير (02)', 'مارس (03)', 'أبريل (04)',
  'مايو (05)', 'يونيو (06)', 'يوليو (07)', 'أغسطس (08)',
  'سبتمبر (09)', 'أكتوبر (10)', 'نوفمبر (11)', 'ديسمبر (12)'
];

const monthNamesEn = [
  'January (01)', 'February (02)', 'March (03)', 'April (04)',
  'May (05)', 'June (06)', 'July (07)', 'August (08)',
  'September (09)', 'October (10)', 'November (11)', 'December (12)'
];

// Internal selected state
const selectedYear = ref(1995);

const selectedMonth = ref(4);

// 0-indexed (4 = May)
const selectedDay = ref(15);

// 3. Computed (computed properties)
const monthNames = computed(() => monthNamesAr);

const weekDayHeaders = computed(() => ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']);

const parsedMinDate = computed(() => {
  if (!props.minDate) return null;
  const parts = props.minDate.split('-');
  if (parts.length !== 3) return null;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
  return { y, m, d, time: new Date(y, m, d).getTime() };
});

// Year options: descending from maxYear to minYear
const yearOptions = computed(() => {
  const years: number[] = [];
  for (let y = props.maxYear; y >= props.minYear; y--) {
    years.push(y);
  }
  return years;
});

// Calculate days in current selected month & year
const daysInMonth = computed(() => {
  return new Date(selectedYear.value, selectedMonth.value + 1, 0).getDate();
});

// Blank days before the 1st day of month
const startBlankDays = computed(() => {
  return new Date(selectedYear.value, selectedMonth.value, 1).getDay();
});

const formattedDisplay = computed(() => {
  if (!props.modelValue && !isOpen.value) {
    return props.placeholder || t('Select Date');
  }
  const cleanM = (selectedMonth.value + 1).toString().padStart(2, '0');
  const cleanD = selectedDay.value.toString().padStart(2, '0');
  const cleanY = selectedYear.value;

  const rawMonthName = monthNames.value[selectedMonth.value]?.split(' ')[0] || '';
  return `${cleanD} ${rawMonthName} ${cleanY}`;
});

// 4. Methods (functions, handlers)
const isDayDisabled = (d: number) => {
  if (!parsedMinDate.value) return false;
  const cellTime = new Date(selectedYear.value, selectedMonth.value, d).getTime();
  return cellTime < parsedMinDate.value.time;
};

// Parse incoming value
const parseDateValue = (str?: string) => {
  if (!str) {
    if (parsedMinDate.value || props.minYear >= new Date().getFullYear()) {
      const now = new Date();
      selectedYear.value = now.getFullYear();
      selectedMonth.value = now.getMonth();
      selectedDay.value = now.getDate();
      if (parsedMinDate.value && new Date(selectedYear.value, selectedMonth.value, selectedDay.value).getTime() < parsedMinDate.value.time) {
        selectedYear.value = parsedMinDate.value.y;
        selectedMonth.value = parsedMinDate.value.m;
        selectedDay.value = parsedMinDate.value.d;
      }
    }
    return;
  }
  const parts = str.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (!isNaN(y)) selectedYear.value = y;
    if (!isNaN(m)) selectedMonth.value = m;
    if (!isNaN(d)) selectedDay.value = d;
  }
};

const onMonthOrYearChange = () => {
  const maxDay = daysInMonth.value;
  if (selectedDay.value > maxDay) {
    selectedDay.value = maxDay;
  }
  if (parsedMinDate.value && isDayDisabled(selectedDay.value)) {
    const firstValid = Array.from({ length: maxDay }, (_, i) => i + 1).find((d) => !isDayDisabled(d));
    if (firstValid) {
      selectedDay.value = firstValid;
    }
  }
};

const isToday = (d: number) => {
  const now = new Date();
  return (
    now.getFullYear() === selectedYear.value &&
    now.getMonth() === selectedMonth.value &&
    now.getDate() === d
  );
};

const openPicker = () => {
  parseDateValue(props.modelValue);
  isOpen.value = true;
};

const closePicker = () => {
  isOpen.value = false;
};

const clearDate = () => {
  emit('update:modelValue', '');
};

const confirmDate = () => {
  if (isDayDisabled(selectedDay.value)) return;
  const cleanM = (selectedMonth.value + 1).toString().padStart(2, '0');
  const cleanD = selectedDay.value.toString().padStart(2, '0');
  const isoString = `${selectedYear.value}-${cleanM}-${cleanD}`;
  emit('update:modelValue', isoString);
  closePicker();
};

// 5. Watches (watch, watchEffect)
watch(() => props.modelValue, (newVal) => {
  parseDateValue(newVal);
}, { immediate: true });

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.app-date-picker-root {
  width: 100%;
}

.date-trigger-shell {
  width: 100%;
  height: 44px;
  background: var(--unity-bg);
  border: 1.5px solid var(--unity-border);
  border-radius: 12px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  text-align: start;
  transition: all 0.2s ease;

  .clear-date-btn {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: none;
    background: var(--unity-bg);
    color: var(--unity-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    cursor: pointer;
    flex-shrink: 0;
  }

  &:hover {
    border-color: var(--unity-primary);
  }

  &.is-open {
    border-color: var(--unity-primary);
    background: var(--unity-surface);
    box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.12);
  }

  .field-icon {
    font-size: 0.88rem;
    color: var(--unity-text-dim);
    margin-inline-end: 8px;
  }

  .date-display-text {
    flex: 1;
    font-size: 0.82rem;
    font-weight: 500;
    color: var(--unity-text-dim);
    font-family: inherit;
  }

  &.has-value {
    .date-display-text {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--unity-text-main);
    }
  }

  .chevron-icon {
    font-size: 0.8rem;
    color: var(--unity-text-dim);
    transition: transform 0.2s ease;
  }

  &.is-open .chevron-icon {
    transform: rotate(180deg);
  }
}

// Backdrop overlay
.date-picker-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 9999999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

// Sheet Card
.date-picker-sheet {
  width: 100%;
  max-width: 360px;
  background: var(--unity-surface, #ffffff);
  border-radius: 22px;
  padding: 14px 16px 18px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  @media (min-width: 520px) {
    border-radius: 22px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  }

  .sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--unity-border-light, #f1f5f9);

    .title-wrap {
      display: flex;
      align-items: center;
      gap: 12px;

      .header-icon {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        background: var(--unity-primary-light);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.15rem;
      }

      h5 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 700;
        color: #0f172a;
      }

      small {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--unity-primary);
      }
    }

    .close-sheet-btn {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #f8fafc;
      border: none;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: #e2e8f0;
        color: #0f172a;
      }
    }
  }

  .selection-nav-bar {
    display: grid;
    grid-template-columns: 1fr 1.3fr;
    gap: 12px;

    .nav-segment {
      display: flex;
      flex-direction: column;
      gap: 4px;

      label {
        font-size: 0.75rem;
        font-weight: 700;
        color: #475569;
      }

      .styled-select {
        height: 42px;
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 12px;
        padding: 0 10px;
        font-size: 0.88rem;
        font-weight: 600;
        color: #0f172a;
        font-family: inherit;
        outline: none;
        cursor: pointer;
        transition: border-color 0.2s;

        &:focus {
          border-color: var(--unity-primary);
          background: #ffffff;
        }
      }
    }
  }

  .calendar-grid-card {
    background: var(--unity-bg, #f8fafc);
    border: 1px solid var(--unity-border, #e2e8f0);
    border-radius: 16px;
    padding: 10px 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;

    .weekdays-row {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--unity-border, #e2e8f0);

      .weekday-name {
        font-size: 0.64rem;
        font-weight: 700;
        color: var(--unity-text-dim, #64748b);
        white-space: nowrap;
      }
    }

    .days-matrix {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;

      .day-cell {
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        font-size: 0.82rem;
        font-weight: 600;

        &.is-blank {
          visibility: hidden;
        }

        &.day-btn {
          background: transparent;
          border: none;
          color: #1e293b;
          cursor: pointer;
          transition: all 0.18s ease;

          &:hover {
            background: #e2e8f0;
          }

          &.is-selected {
            background: var(--unity-primary) !important;
            color: #ffffff !important;
            font-weight: 700;
            box-shadow: 0 4px 12px rgba(var(--unity-primary-rgb), 0.35);
            transform: scale(1.05);
          }

          &.is-today:not(.is-selected) {
            border: 1.5px solid var(--unity-primary);
            color: var(--unity-primary);
            font-weight: 700;
          }

          &:disabled,
          &.is-disabled {
            opacity: 0.3;
            cursor: not-allowed;
            pointer-events: none;
          }
        }
      }
    }
  }

  .sheet-actions {
    display: flex;
    gap: 10px;
    margin-top: 4px;

    .confirm-btn {
      width: 100%;
      flex: 1;
      height: 44px;
      border-radius: 14px;
      font-size: 0.92rem;
      font-weight: 700;
      cursor: pointer;
      border: none;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: var(--unity-primary);
      color: #ffffff;
      box-shadow: 0 6px 18px rgba(var(--unity-primary-rgb), 0.28);

      &:hover {
        background: var(--unity-primary-hover);
      }
    }
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-modal-enter-active,
.fade-modal-leave-active {
  transition: opacity 0.22s ease;
}

.fade-modal-enter-from,
.fade-modal-leave-to {
  opacity: 0;
}
</style>
