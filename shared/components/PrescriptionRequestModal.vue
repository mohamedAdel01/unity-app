<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="rx-backdrop" @click="close">
        <div class="rx-container" @click.stop>
          <!-- Top Bar -->
          <div class="rx-top-bar">
            <button type="button" class="top-nav-btn" @click="close">
              <i class="pi pi-times"></i>
            </button>
            <h3 class="top-title">
              {{ submitted ? t('Request Received!') : t('Request Lab Tests via Prescription') }}
            </h3>
            <div class="avatar-wrap">
              <i class="pi pi-file-arrow-up"></i>
            </div>
          </div>

          <!-- Content -->
          <div class="rx-scroll-content">
            <!-- Form View -->
            <div v-if="!submitted" class="rx-form-view">
              <!-- Card 1: Upload Prescription Image -->
              <div class="rx-card">
                <div class="card-head">
                  <h5><i class="pi pi-camera"></i> {{ t('Upload Prescription Photo') }}</h5>
                  <span v-if="imageDataUrl" class="uploaded-badge">{{ t('Uploaded') }}</span>
                </div>

                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*"
                  class="hidden-file-input"
                  @change="handleFileChange"
                />

                <div v-if="!imageDataUrl" class="upload-dropzone" @click="triggerUpload">
                  <div class="upload-icon-circle">
                    <i class="pi pi-cloud-upload"></i>
                  </div>
                  <strong>{{ t('Tap to upload prescription photo') }}</strong>
                  <small>{{ t('Clear photo of your lab tests prescription') }}</small>
                </div>

                <div v-else class="preview-box">
                  <img :src="imageDataUrl" alt="Prescription preview" />
                  <div class="preview-actions">
                    <button type="button" class="btn-change-img" @click="triggerUpload">
                      <i class="pi pi-refresh"></i>
                      <span>{{ t('Change Photo') }}</span>
                    </button>
                    <button type="button" class="btn-remove-img" @click="clearImage">
                      <i class="pi pi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Card 2: Preferred Day -->
              <div class="rx-card">
                <div class="card-head">
                  <h5><i class="pi pi-calendar"></i> {{ t('Select Preferred Day') }}</h5>
                  <span v-if="selectedDate" class="date-current-badge">{{ formattedSelectedDate }}</span>
                </div>

                <div class="days-scroll-row">
                  <button
                    v-for="d in availableDays"
                    :key="d.date"
                    type="button"
                    class="day-chip-btn"
                    :class="{ active: selectedDate === d.date }"
                    @click="selectedDate = d.date"
                  >
                    <span class="day-lbl">{{ d.label }}</span>
                    <strong class="day-num">{{ d.dayNum }}</strong>
                  </button>
                </div>
              </div>

              <!-- Card 3: Optional Notes -->
              <div class="rx-card">
                <div class="card-head">
                  <h5><i class="pi pi-align-right"></i> {{ t('Additional Notes (Optional)') }}</h5>
                </div>
                <textarea
                  v-model="notes"
                  class="rx-textarea"
                  :placeholder="t('Any notes or questions for the clinic team...')"
                  autocomplete="off"
                  autocorrect="off"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-bwignore="true"
                ></textarea>
              </div>
            </div>

            <!-- Success Screen -->
            <div v-else class="rx-success-screen">
              <div class="success-ring">
                <i class="pi pi-check"></i>
              </div>
              <h3>{{ t('Request Submitted Successfully!') }}</h3>
              <p>{{ t('Our team will contact you as soon as possible to confirm the lab tests and prices.') }}</p>

              <div class="summary-ticket">
                <div class="ticket-row">
                  <span>{{ t('Preferred Day') }}</span>
                  <strong>{{ formattedSelectedDate }}</strong>
                </div>
              </div>

              <button type="button" class="btn-done" @click="close">
                {{ t('Done') }}
              </button>
            </div>
          </div>

          <!-- Bottom Sticky Submit Button -->
          <div v-if="!submitted" class="rx-bottom-action">
            <button
              type="button"
              class="submit-rx-btn"
              :disabled="!canSubmit || submitting"
              @click="submitRequest"
            >
              <i v-if="submitting" class="pi pi-spin pi-spinner"></i>
              <template v-else>
                <span>{{ t('Submit Request') }}</span>
                <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
              </template>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useAppToast } from '@shared/composables/useAppToast';
import { useAuthStore } from '@shared/stores/auth';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'submitted'): void;
}>();

const { t, isRtl } = useI18n();
const api = useUnityApi();
const toast = useAppToast();
const authStore = useAuthStore();
const router = useRouter();

// 2. Data (refs, reactive state)
const fileInputRef = ref<HTMLInputElement | null>(null);
const imageDataUrl = ref('');
const selectedDate = ref('');
const notes = ref('');
const submitting = ref(false);
const submitted = ref(false);
const activeHolidays = ref<any[]>([]);
const liveNow = ref(new Date());
let liveClockTimer: ReturnType<typeof setInterval> | null = null;

// 3. Computed (computed properties)
const toLocalYMD = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const availableDays = computed(() => {
  const days: Array<{ date: string; label: string; dayNum: string }> = [];
  const base = new Date(liveNow.value);
  const todayStr = toLocalYMD(base);
  const tomorrow = new Date(base);
  tomorrow.setDate(base.getDate() + 1);
  const tomorrowStr = toLocalYMD(tomorrow);

  for (let i = 0; i < 30; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const dateStr = toLocalYMD(d);

    // Skip hospital-wide holidays
    const isHospitalHoliday = activeHolidays.value.some((h: any) => {
      if (h.scope !== 'hospital') return false;
      const start = String(h.start_date || '').slice(0, 10);
      const end = String(h.end_date || '').slice(0, 10);
      return dateStr >= start && dateStr <= end;
    });
    if (isHospitalHoliday) continue;

    let label = '';
    if (dateStr === todayStr) label = t('Today');
    else if (dateStr === tomorrowStr) label = t('Tomorrow');
    else label = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'short' });

    const dayNum = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
    days.push({ date: dateStr, label, dayNum });
  }
  return days;
});

const formattedSelectedDate = computed(() => {
  if (!selectedDate.value) return '';
  const d = new Date(selectedDate.value);
  return d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
});

const canSubmit = computed(() => {
  return Boolean(imageDataUrl.value && selectedDate.value);
});

// 4. Methods (functions, handlers)
const CLIENT_ACTIVE_HOLIDAYS = async () => {
  try {
    const res = await api.apiRequest({ service: 'CLIENT_ACTIVE_HOLIDAYS' });
    if (res?.status && Array.isArray(res.data)) {
      activeHolidays.value = res.data;
    }
  } catch (_) {}
};

const triggerUpload = () => {
  fileInputRef.value?.click();
};

const clearImage = () => {
  imageDataUrl.value = '';
  if (fileInputRef.value) fileInputRef.value.value = '';
};

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1000;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      imageDataUrl.value = canvas.toDataURL('image/jpeg', 0.8);
    };
    img.src = String(ev.target?.result || '');
  };
  reader.readAsDataURL(file);
};

const submitRequest = async () => {
  if (!canSubmit.value || submitting.value) return;

  if (!authStore.isAuthenticated) {
    toast.info(t('Please login to submit your prescription request'));
    close();
    useBookingModal().openQuickLogin();
    return;
  }

  try {
    submitting.value = true;
    const res = await api.apiRequest({
      service: 'CREATE_PRESCRIPTION_REQUEST',
      payload: {
        image_url: imageDataUrl.value,
        preferred_date: selectedDate.value,
        notes: notes.value.trim() || undefined,
      },
    });

    if (res?.status) {
      submitted.value = true;
      emit('submitted');
    } else {
      toast.error(res?.message || t('Failed to submit request'));
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to submit request'));
  } finally {
    submitting.value = false;
  }
};

const close = () => {
  emit('update:modelValue', false);
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      liveNow.value = new Date();
      submitted.value = false;
      imageDataUrl.value = '';
      notes.value = '';
      await CLIENT_ACTIVE_HOLIDAYS();
      if (availableDays.value.length > 0) {
        selectedDate.value = availableDays.value[0].date;
      }
    }
  }
);

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  liveClockTimer = setInterval(() => {
    liveNow.value = new Date();
  }, 30000);
});

onUnmounted(() => {
  if (liveClockTimer) {
    clearInterval(liveClockTimer);
    liveClockTimer = null;
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.rx-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @media (min-width: 520px) {
    align-items: center;
    padding: 16px;
  }
}

.rx-container {
  width: 100%;
  max-width: 460px;
  max-height: 92dvh;
  background: var(--unity-bg);
  border-radius: 26px 26px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  @media (min-width: 520px) {
    border-radius: 24px;
  }
}

.rx-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: var(--unity-surface);
  border-bottom: 1px solid var(--unity-border-subtle);

  .top-nav-btn {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .top-title {
    margin: 0;
    font-size: 0.96rem;
    font-weight: 800;
    color: var(--unity-text-main);
  }

  .avatar-wrap {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.rx-scroll-content {
  flex: 1;
  overflow-y: auto;
  padding: 14px 16px;
}

.rx-form-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rx-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border-subtle);
  border-radius: 18px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  .card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;

    h5 {
      margin: 0;
      font-size: 0.86rem;
      font-weight: 800;
      color: var(--unity-text-main);
      display: flex;
      align-items: center;
      gap: 6px;

      i {
        color: var(--unity-primary);
      }
    }

    .uploaded-badge,
    .date-current-badge,
    .selected-slot-preview {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
    }
  }
}

.hidden-file-input {
  display: none;
}

.upload-dropzone {
  border: 1.5px dashed var(--unity-primary);
  border-radius: 14px;
  background: rgba(4, 120, 87, 0.04);
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  cursor: pointer;

  .upload-icon-circle {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
  }

  strong {
    font-size: 0.86rem;
    color: var(--unity-text-main);
  }

  small {
    font-size: 0.74rem;
    color: var(--unity-text-dim);
  }
}

.preview-box {
  display: flex;
  flex-direction: column;
  gap: 8px;

  img {
    width: 100%;
    max-height: 200px;
    object-fit: contain;
    border-radius: 12px;
    background: var(--unity-bg);
    border: 1px solid var(--unity-border);
  }

  .preview-actions {
    display: flex;
    gap: 8px;

    .btn-change-img {
      flex: 1;
      height: 38px;
      border-radius: 10px;
      border: 1px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-main);
      font-size: 0.8rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
    }

    .btn-remove-img {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      border: 1px solid #fecaca;
      background: #fef2f2;
      color: #ef4444;
      cursor: pointer;
    }
  }
}

.days-scroll-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  .day-chip-btn {
    flex-shrink: 0;
    min-width: 72px;
    padding: 8px 10px;
    border-radius: 14px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    cursor: pointer;

    .day-lbl {
      font-size: 0.72rem;
      color: var(--unity-text-dim);
      font-weight: 600;
    }

    .day-num {
      font-size: 0.84rem;
      font-weight: 800;
    }

    &.active {
      background: var(--unity-primary);
      border-color: var(--unity-primary);
      color: #ffffff;

      .day-lbl {
        color: rgba(255, 255, 255, 0.85);
      }
    }
  }
}

.slots-chips {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  .slot-chip {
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
      background: var(--unity-primary);
      border-color: var(--unity-primary);
      color: #ffffff;
    }

    &.is-booked,
    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      pointer-events: none;
      background: var(--unity-surface-muted, #f1f5f9);
      color: var(--unity-text-dim, #94a3b8);
    }
  }
}

.rx-textarea {
  width: 100%;
  min-height: 58px;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1.5px solid var(--unity-border);
  background: var(--unity-bg);
  color: var(--unity-text-main);
  font-size: 0.84rem;
  font-family: inherit;
  box-sizing: border-box;
  resize: vertical;

  &:focus {
    outline: none;
    border-color: var(--unity-primary);
    background: var(--unity-surface);
  }
}

.rx-bottom-action {
  padding: 12px 18px max(24px, calc(env(safe-area-inset-bottom, 16px) + 12px));
  background: var(--unity-surface);
  border-top: 1px solid var(--unity-border-subtle);

  .submit-rx-btn {
    width: 100%;
    height: 48px;
    border-radius: 14px;
    border: none;
    background: var(--unity-primary);
    color: #ffffff;
    font-size: 0.92rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;

    &:disabled {
      opacity: 0.48;
      cursor: not-allowed;
      pointer-events: none;
      background: var(--unity-surface-muted, #f1f5f9);
      color: var(--unity-text-dim, #94a3b8);
    }
  }
}

.rx-success-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px 12px;
  gap: 12px;

  .success-ring {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.8rem;
  }

  h3 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 800;
    color: var(--unity-text-main);
  }

  p {
    margin: 0;
    font-size: 0.84rem;
    color: var(--unity-text-muted);
    line-height: 1.5;
  }

  .summary-ticket {
    width: 100%;
    background: var(--unity-surface);
    border: 1px solid var(--unity-border);
    border-radius: 14px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;

    .ticket-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.82rem;

      span {
        color: var(--unity-text-dim);
      }

      strong {
        color: var(--unity-text-main);
      }
    }
  }

  .btn-done {
    width: 100%;
    height: 46px;
    border-radius: 14px;
    border: none;
    background: var(--unity-primary);
    color: #ffffff;
    font-size: 0.9rem;
    font-weight: 800;
    cursor: pointer;
    margin-top: 6px;
  }
}
</style>
