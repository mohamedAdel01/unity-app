<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="isOpen" class="holiday-modal-backdrop" @click="emit('close')">
        <div class="holiday-modal-card" @click.stop>
          <div class="modal-head">
            <div class="head-title">
              <i class="pi pi-calendar-minus"></i>
              <h4>{{ holiday?.id ? t('Edit Holiday') : t('Add Holiday') }}</h4>
            </div>
            <button type="button" class="close-btn" @click="emit('close')">
              <i class="pi pi-times"></i>
            </button>
          </div>

          <form class="holiday-form" @submit.prevent="handleSubmit">
            <!-- Scope Selection -->
            <div class="form-group">
              <label>{{ t('Holiday Scope') }}</label>
              <div class="scope-pills">
                <button
                  v-for="opt in scopeOptions"
                  :key="opt.value"
                  type="button"
                  class="scope-pill"
                  :class="{ active: form.scope === opt.value }"
                  @click="form.scope = opt.value"
                >
                  <i :class="opt.icon"></i>
                  <span>{{ opt.label }}</span>
                </button>
              </div>
            </div>

            <!-- Target Clinic (when scope === clinic) -->
            <div v-if="form.scope === 'clinic'" class="form-group">
              <label>{{ t('Select Clinic') }}</label>
              <select v-model="form.clinic_id" class="unity-input" required>
                <option value="" disabled>{{ t('Choose clinic...') }}</option>
                <option v-for="c in clinics" :key="c.id" :value="c.id">
                  {{ isRtl ? (c.name_ar || c.name_en) : (c.name_en || c.name_ar) }}
                </option>
              </select>
            </div>

            <!-- Target Doctor (when scope === doctor) -->
            <div v-if="form.scope === 'doctor'" class="form-group">
              <label>{{ t('Select Doctor') }}</label>
              <select v-model="form.doctor_id" class="unity-input" required>
                <option value="" disabled>{{ t('Choose doctor...') }}</option>
                <option v-for="d in doctors" :key="d.id" :value="d.id">
                  {{ isRtl ? (d.name_ar || d.name_en || d.name) : (d.name_en || d.name_ar || d.name) }}
                </option>
              </select>
            </div>

            <!-- Date Range -->
            <div class="dates-grid">
              <div class="form-group">
                <label>{{ t('Start Date') }}</label>
                <AppDatePickerModal
                  v-model="form.start_date"
                  :title="t('Start Date')"
                  :min-year="currentYear"
                  :max-year="currentYear + 2"
                />
              </div>

              <div class="form-group">
                <label>{{ t('End Date') }}</label>
                <AppDatePickerModal
                  v-model="form.end_date"
                  :title="t('End Date')"
                  :min-year="currentYear"
                  :max-year="currentYear + 2"
                />
              </div>
            </div>

            <!-- Arabic Message -->
            <div class="form-group">
              <label>{{ t('Holiday Message (Arabic)') }}</label>
              <textarea
                v-model="form.message_ar"
                class="unity-textarea"
                :placeholder="t('e.g. Hospital is closed for Eid holiday')"
                required
                autocomplete="off"
                autocorrect="off"
                data-lpignore="true"
                data-1p-ignore="true"
                data-bwignore="true"
              ></textarea>
            </div>

            <!-- English Message -->
            <div class="form-group">
              <label>{{ t('Holiday Message (English)') }}</label>
              <textarea
                v-model="form.message_en"
                class="unity-textarea"
                :placeholder="t('Optional English message')"
                autocomplete="off"
                autocorrect="off"
                data-lpignore="true"
                data-1p-ignore="true"
                data-bwignore="true"
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-cancel" :disabled="saving" @click="emit('close')">
                {{ t('Cancel') }}
              </button>
              <button type="submit" class="btn-save" :disabled="!isValid || saving">
                <i v-if="saving" class="pi pi-spin pi-spinner"></i>
                <span v-else>{{ holiday?.id ? t('Save Changes') : t('Save Holiday') }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useUnityApi } from '@shared/composables/useUnityApi';
import AppDatePickerModal from '@shared/components/common/AppDatePickerModal.vue';

const props = defineProps<{
  isOpen: boolean;
  holiday?: any;
  saving?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: any): void;
}>();

const { t, isRtl } = useI18n();
const api = useUnityApi();

// 2. Data (refs, reactive state)
const clinics = ref<any[]>([]);
const doctors = ref<any[]>([]);
const currentYear = new Date().getFullYear();

const form = ref({
  scope: 'hospital' as 'hospital' | 'clinic' | 'doctor',
  clinic_id: '',
  doctor_id: '',
  start_date: '',
  end_date: '',
  message_ar: '',
  message_en: '',
});

// 3. Computed (computed properties)
const scopeOptions = computed(() => [
  { value: 'hospital' as const, label: t('Hospital'), icon: 'pi pi-building' },
  { value: 'clinic' as const, label: t('Clinic'), icon: 'pi pi-sitemap' },
  { value: 'doctor' as const, label: t('Doctor'), icon: 'pi pi-user' },
]);

const isValid = computed(() => {
  if (!form.value.start_date || !form.value.end_date) return false;
  if (form.value.end_date < form.value.start_date) return false;
  if (!form.value.message_ar.trim()) return false;
  if (form.value.scope === 'clinic' && !form.value.clinic_id) return false;
  if (form.value.scope === 'doctor' && !form.value.doctor_id) return false;
  return true;
});

// 4. Methods (functions, handlers)
const ADMIN_CLINICS = async () => {
  if (clinics.value.length > 0) return;
  try {
    const res = await api.apiRequest({
      service: 'ADMIN_CLINICS',
      filter: { limit: 100, page: 1 },
    });
    const list = res?.data?.clinics || res?.data?.items || res?.data || [];
    if (Array.isArray(list)) clinics.value = list;
  } catch (e) {}
};

const ADMIN_DOCTORS = async () => {
  if (doctors.value.length > 0) return;
  try {
    const res = await api.apiRequest({
      service: 'ADMIN_DOCTORS',
      filter: { limit: 100, page: 1 },
    });
    const list = res?.data?.doctors || res?.data?.items || res?.data || [];
    if (Array.isArray(list)) doctors.value = list;
  } catch (e) {}
};

const handleSubmit = () => {
  if (!isValid.value || props.saving) return;
  emit('save', {
    ...(props.holiday?.id ? { id: props.holiday.id } : {}),
    scope: form.value.scope,
    clinic_id: form.value.scope === 'clinic' ? form.value.clinic_id : null,
    doctor_id: form.value.scope === 'doctor' ? form.value.doctor_id : null,
    start_date: form.value.start_date,
    end_date: form.value.end_date,
    message_ar: form.value.message_ar.trim(),
    message_en: form.value.message_en.trim() || null,
  });
};

// 5. Watches (watch, watchEffect)
watch(
  () => form.value.start_date,
  (val) => {
    if (val && form.value.end_date && form.value.end_date < val) {
      form.value.end_date = val;
    }
  }
);

watch(
  () => form.value.scope,
  (scope) => {
    if (scope === 'clinic') ADMIN_CLINICS();
    if (scope === 'doctor') ADMIN_DOCTORS();
  }
);

watch(
  () => [props.isOpen, props.holiday],
  ([open]) => {
    if (!open) return;
    if (props.holiday?.id) {
      form.value = {
        scope: props.holiday.scope || 'hospital',
        clinic_id: props.holiday.clinic_id || '',
        doctor_id: props.holiday.doctor_id || '',
        start_date: props.holiday.start_date || '',
        end_date: props.holiday.end_date || '',
        message_ar: props.holiday.message_ar || '',
        message_en: props.holiday.message_en || '',
      };
      if (form.value.scope === 'clinic') ADMIN_CLINICS();
      if (form.value.scope === 'doctor') ADMIN_DOCTORS();
    } else {
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      form.value = {
        scope: 'hospital',
        clinic_id: '',
        doctor_id: '',
        start_date: todayStr,
        end_date: todayStr,
        message_ar: '',
        message_en: '',
      };
    }
  },
  { immediate: true }
);

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.holiday-modal-backdrop {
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

.holiday-modal-card {
  width: 100%;
  max-width: 440px;
  max-height: 90dvh;
  overflow-y: auto;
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

  .holiday-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;

    label {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }
  }

  .scope-pills {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;

    .scope-pill {
      height: 40px;
      border-radius: 12px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-main);
      font-size: 0.78rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      cursor: pointer;

      &.active {
        border-color: var(--unity-primary);
        background: var(--unity-primary-light);
        color: var(--unity-primary);
      }
    }
  }

  .dates-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .unity-input {
    width: 100%;
    height: 44px;
    padding: 0 12px;
    border-radius: 12px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    font-size: 0.84rem;
    font-family: inherit;

    &:focus {
      outline: none;
      border-color: var(--unity-primary);
      background: var(--unity-surface);
      box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.12);
    }
  }

  .unity-textarea {
    width: 100%;
    min-height: 58px;
    padding: 8px 12px;
    border-radius: 12px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    font-size: 0.84rem;
    font-family: inherit;
    resize: vertical;

    &:focus {
      outline: none;
      border-color: var(--unity-primary);
      background: var(--unity-surface);
      box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.12);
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
