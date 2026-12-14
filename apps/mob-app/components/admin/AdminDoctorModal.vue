<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click="close">
      <div class="modal-sheet" @click.stop="isClinicDropdownOpen = false">
      <!-- Modal Header -->
      <div class="modal-header">
        <div class="header-title">
          <i :class="activeDoctorId ? 'pi pi-user-edit' : 'pi pi-user-plus'"></i>
          <h4>{{ props.doctor?.id ? t('Edit Doctor') : (currentStep === 2 ? t('Doctor Pricing') : t('Add New Doctor')) }}</h4>
        </div>
        <button class="btn-close" :aria-label="t('Close')" @click="close">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <!-- 2-Step Bar -->
      <div class="doctor-steps-bar">
        <button
          type="button"
          class="step-tab-btn"
          :class="{ 'is-active': currentStep === 1, 'is-done': currentStep === 2 && Boolean(activeDoctorId) }"
          :disabled="!props.doctor?.id && currentStep === 2"
          @click="props.doctor?.id ? (currentStep = 1) : null"
        >
          <span class="step-badge">1</span>
          <span>{{ t('Doctor Info') }}</span>
        </button>
        <div class="step-line" :class="{ 'is-active': currentStep === 2 }"></div>
        <button
          type="button"
          class="step-tab-btn"
          :class="{ 'is-active': currentStep === 2 }"
          :disabled="!activeDoctorId"
          @click="activeDoctorId ? (currentStep = 2) : null"
        >
          <span class="step-badge">2</span>
          <span>{{ t('Doctor Pricing') }}</span>
        </button>
      </div>

      <!-- Modal Body -->
      <form class="doctor-form" @submit.prevent="currentStep === 1 ? handleSubmit() : handleSaveFees()">
        <Transition :name="stepTransitionName" mode="out-in">
        <div v-if="currentStep === 1" key="step-1" class="form-body">
          <!-- Doctor Avatar Upload (Full section is clickable) -->
        <div 
          class="avatar-upload-section" 
          role="button" 
          tabindex="0" 
          :title="t('Upload Photo')"
          @click="triggerFileInput"
          @keydown.enter.prevent="triggerFileInput"
          @keydown.space.prevent="triggerFileInput"
        >
          <div class="avatar-preview-wrapper">
            <img 
              v-if="form.avatar" 
              :src="resolvePreview(form.avatar)" 
              alt="Doctor Avatar" 
              class="avatar-preview-img" 
            />
            <div v-else class="avatar-preview-placeholder">
              <i class="pi pi-user"></i>
            </div>

            <!-- Upload / Change Button -->
            <button 
              type="button" 
              class="btn-avatar-camera" 
              :title="t('Upload Photo')"
              :aria-label="t('Upload Photo')"
              @click.stop="triggerFileInput"
            >
              <i class="pi pi-camera"></i>
            </button>

            <!-- Delete / Clear Avatar Button -->
            <button 
              v-if="form.avatar" 
              type="button" 
              class="btn-avatar-trash" 
              :title="t('Remove Photo')"
              :aria-label="t('Remove Photo')"
              @click.stop="removeAvatar"
            >
              <i class="pi pi-trash"></i>
            </button>
          </div>

          <div class="avatar-info-hint">
            <span class="avatar-label">{{ t('Doctor Photo') }}</span>
            <span class="avatar-subtext">{{ form.avatar ? t('Click to change photo') : t('JPG, PNG or WebP') }}</span>
          </div>

          <input 
            ref="fileInputRef" 
            type="file" 
            accept="image/*" 
            class="hidden-file-input" 
            @change="handleFileChange" 
          />
        </div>

        <!-- Doctor Name (Arabic) -->
        <div class="form-group">
          <label>{{ t('Doctor Name (Arabic)') }} <span class="required">*</span></label>
          <div class="input-shell">
            <i class="pi pi-user"></i>
            <input 
              v-model="form.name_ar" 
              type="text" 
              :placeholder="t('e.g. Dr. Ahmed Al-Mansoury')" 
              dir="rtl"
              required 
              autofocus
            />
          </div>
        </div>

        <!-- Doctor Name (English) -->
        <div class="form-group">
          <label>{{ t('Doctor Name (English)') }}</label>
          <div class="input-shell">
            <i class="pi pi-user"></i>
            <input 
              v-model="form.name_en" 
              type="text" 
              placeholder="e.g. Dr. Ahmed Al-Mansoury" 
              dir="ltr"
            />
          </div>
        </div>

        <!-- Doctor Account Details (Phone Number) -->
        <div class="form-group">
          <label>{{ t('Phone Number') }}</label>
          <div class="input-shell">
            <i class="pi pi-phone"></i>
            <input 
              v-model="form.phone" 
              type="tel" 
              :placeholder="t('e.g. 01012345678')" 
              dir="ltr"
              autocomplete="off"
            />
          </div>
        </div>

        <!-- Clinic Custom Dropdown (100% inside modal, never overflows screen) -->
        <div class="form-group">
          <label>{{ t('Clinic') }} <span class="required">*</span></label>
          <div class="custom-select-shell" :class="{ 'is-open': isClinicDropdownOpen }" @click.stop>
            <button 
              type="button" 
              class="select-trigger-btn" 
              @click="isClinicDropdownOpen = !isClinicDropdownOpen"
            >
              <div class="trigger-label-group">
                <i class="pi pi-building"></i>
                <span class="selected-text" :class="{ 'is-placeholder': !form.clinic_id }">
                  {{ selectedClinicName || t('Select Clinic...') }}
                </span>
              </div>
              <i class="pi pi-chevron-down chevron-icon" :class="{ 'rotated': isClinicDropdownOpen }"></i>
            </button>

            <!-- Dropdown Options List -->
            <transition name="dropdown-fade">
              <div 
                v-if="isClinicDropdownOpen" 
                class="dropdown-menu-list"
                :class="isRtl ? 'dropdown-rtl' : 'dropdown-ltr'"
              >
                <div 
                  v-for="clinic in clinics" 
                  :key="clinic.id" 
                  class="dropdown-option-item"
                  :class="{ 'is-selected': String(clinic.id) === String(form.clinic_id) }"
                  @click="selectClinic(clinic.id)"
                >
                  <div class="option-content">
                    <span class="clinic-bullet"></span>
                    <span class="clinic-name">{{ getClinicDisplayName(clinic) }}</span>
                  </div>
                  <i v-if="String(clinic.id) === String(form.clinic_id)" class="pi pi-check check-icon"></i>
                </div>

                <div v-if="clinics.length === 0" class="empty-clinics-hint">
                  {{ t('No clinics available') }}
                </div>
              </div>
            </transition>
          </div>
        </div>

        <!-- Shared Consultation Duration (applies to Clinic, Home & Online) -->
        <div class="form-group">
          <label>{{ t('Consultation Duration') }}</label>
          <div class="input-shell">
            <i class="pi pi-clock"></i>
            <input 
              v-model="form.slot_duration" 
              type="number" 
              min="5"
              max="120"
              step="5"
              placeholder="15" 
            />
          </div>
        </div>

        <!-- Doctor Description (Arabic) -->
        <div class="form-group">
          <label>{{ t('Doctor Description (Arabic)') }}</label>
          <textarea 
            v-model="form.description_ar" 
            rows="2"
            dir="rtl"
            class="textarea-shell"
            :placeholder="t('Write doctor description, qualifications, and clinical experience in Arabic...')"
          ></textarea>
        </div>

        <!-- Doctor Description (English) -->
        <div class="form-group">
          <label>{{ t('Doctor Description (English)') }}</label>
          <textarea 
            v-model="form.description_en" 
            rows="2"
            dir="ltr"
            class="textarea-shell"
            placeholder="Write doctor description, qualifications, and clinical experience in English..."
          ></textarea>
        </div>

        </div>

        <!-- STEP 2: Doctor Fee Matrix (doctor_fee) -->
        <div v-else key="step-2" class="form-body">
          <div v-if="!props.doctor?.id && createdDoctorId" class="step2-welcome-banner">
            <i class="pi pi-check-circle"></i>
            <span>{{ t('Doctor registered! Now set the consultation, follow-up & session prices.') }}</span>
          </div>

          <div v-for="mode in feeModes" :key="mode.key" class="consult-section-card is-enabled">
            <div class="consult-section-header">
              <div class="section-title-group">
                <span class="section-icon" :class="mode.key"><i :class="mode.icon"></i></span>
                <span class="section-title">{{ t(mode.title) }}</span>
              </div>
            </div>

            <div class="fee-kinds-list">
              <div
                v-for="kind in feeKinds"
                :key="`${mode.key}_${kind.key}`"
                class="fee-kind-row"
                :class="{ 'is-inactive': !feeForm[`${mode.key}_${kind.key}_status`] }"
              >
                <label class="fee-kind-toggle">
                  <span class="unity-switch">
                    <input
                      type="checkbox"
                      v-model="feeForm[`${mode.key}_${kind.key}_status`]"
                    />
                    <span class="switch-slider"></span>
                  </span>
                  <span class="fee-kind-label">{{ t(kind.label) }}</span>
                </label>

                <div class="input-shell fee-input-shell">
                  <input
                    v-model="feeForm[`${mode.key}_${kind.key}_fee`]"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    :disabled="!feeForm[`${mode.key}_${kind.key}_status`]"
                  />
                  <span class="currency-unit">{{ t('EGP') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </Transition>

        <!-- Modal Actions -->
        <div class="modal-actions">
          <template v-if="currentStep === 1">
            <button type="submit" class="btn-submit" :disabled="!isFormValid || loading">
              <i v-if="loading" class="pi pi-spin pi-spinner"></i>
              <span v-else>{{ props.doctor?.id ? t('Save Changes') : t('Save & Continue to Pricing') }}</span>
            </button>
          </template>
          <template v-else>
            <button
              v-if="!props.doctor?.id"
              type="button"
              class="btn-skip"
              :disabled="loading"
              @click="close"
            >
              {{ t('Skip for now') }}
            </button>
            <button type="submit" class="btn-submit" :disabled="loading">
              <i v-if="loading" class="pi pi-spin pi-spinner"></i>
              <span v-else>{{ t('Save Pricing') }}</span>
            </button>
          </template>
        </div>
      </form>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useAppToast } from '@shared/composables/useAppToast';
import { useModalState } from '@shared/composables/useModalState';
import { useGlobalStore } from '@shared/stores/global';
import { useStepTransition } from '@shared/composables/useStepTransition';
import { compressImageFile } from '@shared/utils/image';

interface Doctor {
  id?: string | number;
  name?: string;
  name_ar?: string;
  name_en?: string;
  phone?: string;
  user?: any;
  clinic?: any;
  clinic_id?: string | number;
  status?: boolean;
  is_active?: boolean;
  clinic_consultation_status?: boolean;
  consultation_fee?: number | string | null;
  home_consultation_fee?: number | string | null;
  home_consultation_status?: boolean;
  online_consultation_fee?: number | string | null;
  online_consultation_status?: boolean;
  slot_duration?: number | string | null;
}

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    doctor?: Doctor | null;
    clinics?: any[];
  }>(),
  {
    doctor: null,
    clinics: () => [],
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'created', doc: any): void;
  (e: 'updated', doc: any): void;
}>();

const { t, isRtl } = useI18n();
const api = useUnityApi();
const toast = useAppToast();
const globalStore = useGlobalStore();
const { registerModalOpen, registerModalClose } = useModalState();

// 2. Data (refs, reactive state)
const currentStep = ref<1 | 2>(1);
const { stepTransitionName } = useStepTransition(currentStep);
const createdDoctorId = ref<string | number | null>(null);
const createdDoctorData = ref<any>(null);
const isClinicDropdownOpen = ref(false);
const clinics = ref<any[]>([]);
const fileInputRef = ref<HTMLInputElement | null>(null);

const feeModes = [
  { key: 'clinic', title: 'In-Clinic Consultation', icon: 'pi pi-building' },
  { key: 'home', title: 'Home Visit Reservation', icon: 'pi pi-home' },
  { key: 'online', title: 'Online Video Consultation', icon: 'pi pi-video' },
];

const feeKinds = [
  { key: 'consultation', label: 'Consultation' },
  { key: 'follow_up', label: 'Follow-up' },
  { key: 'session', label: 'Session' },
];

const defaultFeeForm = () => ({
  clinic_consultation_status: true,
  clinic_consultation_fee: '' as number | string,
  clinic_follow_up_status: false,
  clinic_follow_up_fee: '' as number | string,
  clinic_session_status: false,
  clinic_session_fee: '' as number | string,

  home_consultation_status: false,
  home_consultation_fee: '' as number | string,
  home_follow_up_status: false,
  home_follow_up_fee: '' as number | string,
  home_session_status: false,
  home_session_fee: '' as number | string,

  online_consultation_status: false,
  online_consultation_fee: '' as number | string,
  online_follow_up_status: false,
  online_follow_up_fee: '' as number | string,
  online_session_status: false,
  online_session_fee: '' as number | string,
});

const feeForm = ref<Record<string, any>>(defaultFeeForm());

const form = ref<{
  name_ar: string;
  name_en: string;
  phone: string;
  password: string;
  avatar: string;
  clinic_id: string | number;
  clinic_consultation_status: boolean;
  consultation_fee: number | string;
  home_consultation_status: boolean;
  home_consultation_fee: number | string;
  online_consultation_status: boolean;
  online_consultation_fee: number | string;
  slot_duration: number | string;
  description_ar: string;
  description_en: string;
}>({
  name_ar: '',
  name_en: '',
  phone: '',
  password: '',
  avatar: '',
  clinic_id: '',
  clinic_consultation_status: true,
  consultation_fee: '',
  home_consultation_status: false,
  home_consultation_fee: '',
  online_consultation_status: false,
  online_consultation_fee: '',
  slot_duration: '',
  description_ar: '',
  description_en: '',
});

// 3. Computed (computed properties)
const activeDoctorId = computed(() => props.doctor?.id || createdDoctorId.value || null);

const loading = computed(() => {
  return (
    globalStore.loading.includes('ADMIN_CREATE_DOCTOR') ||
    globalStore.loading.includes('ADMIN_UPDATE_DOCTOR') ||
    globalStore.loading.includes('ADMIN_UPDATE_DOCTOR_FEES')
  );
});

const selectedClinicName = computed(() => {
  if (!form.value.clinic_id) return '';
  const match = clinics.value.find((c) => String(c.id) === String(form.value.clinic_id));
  if (!match) return '';
  return getClinicDisplayName(match);
});

const isFormValid = computed(() => {
  return (
    (form.value.name_ar.trim().length >= 2 || form.value.name_en.trim().length >= 2) &&
    !!form.value.clinic_id
  );
});

// 4. Methods (functions, handlers)
const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleFileChange = async (e: Event) => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  if (file.size > 15 * 1024 * 1024) {
    toast.error(t('Image size exceeds 15MB'));
    return;
  }

  try {
    const compressed = await compressImageFile(file, 480, 0.82);
    form.value.avatar = compressed;
  } catch {
    toast.error(t('Failed to process image'));
  }
};

const removeAvatar = () => {
  form.value.avatar = '';
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
};

const resolvePreview = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/')) {
    return url;
  }
  const config = useRuntimeConfig();
  const baseUrl = config.public?.API_URL || config.public?.apiUrl || 'http://localhost:4000';
  return `${baseUrl}${url}`;
};

const selectClinic = (id: any) => {
  form.value.clinic_id = id;
  isClinicDropdownOpen.value = false;
};

const syncFeeFormFromDoctor = (doc: any) => {
  if (!doc) {
    feeForm.value = defaultFeeForm();
    return;
  }
  const f = doc.doctor_fee || {};
  const toVal = (v: any) => (v !== undefined && v !== null ? Number(v) : '');
  feeForm.value = {
    clinic_consultation_status: f.clinic_consultation_status !== undefined ? Boolean(f.clinic_consultation_status) : (doc.clinic_consultation_status !== undefined ? Boolean(doc.clinic_consultation_status) : true),
    clinic_consultation_fee: toVal(f.clinic_consultation_fee ?? doc.consultation_fee),
    clinic_follow_up_status: Boolean(f.clinic_follow_up_status),
    clinic_follow_up_fee: toVal(f.clinic_follow_up_fee),
    clinic_session_status: Boolean(f.clinic_session_status),
    clinic_session_fee: toVal(f.clinic_session_fee),

    home_consultation_status: f.home_consultation_status !== undefined ? Boolean(f.home_consultation_status) : Boolean(doc.home_consultation_status),
    home_consultation_fee: toVal(f.home_consultation_fee ?? doc.home_consultation_fee),
    home_follow_up_status: Boolean(f.home_follow_up_status),
    home_follow_up_fee: toVal(f.home_follow_up_fee),
    home_session_status: Boolean(f.home_session_status),
    home_session_fee: toVal(f.home_session_fee),

    online_consultation_status: f.online_consultation_status !== undefined ? Boolean(f.online_consultation_status) : Boolean(doc.online_consultation_status),
    online_consultation_fee: toVal(f.online_consultation_fee ?? doc.online_consultation_fee),
    online_follow_up_status: Boolean(f.online_follow_up_status),
    online_follow_up_fee: toVal(f.online_follow_up_fee),
    online_session_status: Boolean(f.online_session_status),
    online_session_fee: toVal(f.online_session_fee),
  };
};

const close = () => {
  isClinicDropdownOpen.value = false;
  currentStep.value = 1;
  createdDoctorId.value = null;
  createdDoctorData.value = null;
  feeForm.value = defaultFeeForm();
  form.value = {
    name_ar: '',
    name_en: '',
    phone: '',
    password: '',
    avatar: '',
    clinic_id: '',
    clinic_consultation_status: true,
    consultation_fee: '',
    home_consultation_status: false,
    home_consultation_fee: '',
    online_consultation_status: false,
    online_consultation_fee: '',
    slot_duration: '',
    description_ar: '',
    description_en: '',
  };
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
  emit('close');
};

const getClinicDisplayName = (clinic: any) => {
  if (!clinic) return '';
  const isAr = Boolean(isRtl.value);
  if (isAr) {
    return clinic.name_ar || clinic.name || clinic.name_en || '';
  }
  return clinic.name_en || clinic.name || clinic.name_ar || '';
};

const ADMIN_CLINICS = async () => {
  try {
    const res = await api.apiRequest({ 
      service: 'ADMIN_CLINICS',
      filter: { page: 1, limit: 100 },
    });
    const raw = Array.isArray(res?.data) ? res.data : (res?.data?.items || []);
    if (raw.length > 0) {
      clinics.value = raw.map((c: any) => ({
        id: c.id,
        name_ar: c.name_ar || '',
        name_en: c.name_en || '',
        name: getClinicDisplayName(c),
        is_active: c.is_active ?? true,
      }));
      if (!form.value.clinic_id && clinics.value.length > 0) {
        form.value.clinic_id = clinics.value[0].id;
      }
    }
  } catch (err) {
    if (props.clinics && props.clinics.length > 0) {
      clinics.value = props.clinics.map((c: any) => ({
        ...c,
        name: getClinicDisplayName(c),
      }));
    }
  }
};

const handleSubmit = async () => {
  if (!isFormValid.value || loading.value) return;

  try {
    const matchedClinic = clinics.value.find((c) => String(c.id) === String(form.value.clinic_id)) || null;

    const clinicStatus = Boolean(form.value.clinic_consultation_status);
    const numConsultation = clinicStatus && form.value.consultation_fee !== '' && form.value.consultation_fee !== null ? Number(form.value.consultation_fee) : 0;
    const homeStatus = Boolean(form.value.home_consultation_status);
    const numHomeFee = homeStatus && form.value.home_consultation_fee !== '' && form.value.home_consultation_fee !== null ? Number(form.value.home_consultation_fee) : 0;
    const onlineStatus = Boolean(form.value.online_consultation_status);
    const numOnlineFee = onlineStatus && form.value.online_consultation_fee !== '' && form.value.online_consultation_fee !== null ? Number(form.value.online_consultation_fee) : 0;
    const numSlotDuration = form.value.slot_duration !== '' && form.value.slot_duration !== null ? Number(form.value.slot_duration) : 15;
    const cleanDescAr = form.value.description_ar?.trim() || '';
    const cleanDescEn = form.value.description_en?.trim() || '';
    const arName = form.value.name_ar.trim();
    const enName = form.value.name_en.trim();

    const payload: any = {
      name_ar: arName,
      name_en: enName || null,
      avatar: form.value.avatar || null,
      clinic_id: form.value.clinic_id,
      clinic_consultation_status: clinicStatus,
      consultation_fee: numConsultation,
      home_consultation_status: homeStatus,
      home_consultation_fee: numHomeFee,
      online_consultation_status: onlineStatus,
      online_consultation_fee: numOnlineFee,
      slot_duration: numSlotDuration,
      description_ar: cleanDescAr || null,
      description_en: cleanDescEn || null,
    };

    if (form.value.phone?.trim()) {
      payload.phone = form.value.phone.trim();
    }
    if (!props.doctor?.id) {
      payload.password = '123456';
    }

    const res = await api.apiRequest({
      service: props.doctor?.id ? 'ADMIN_UPDATE_DOCTOR' : 'ADMIN_CREATE_DOCTOR',
      payload: props.doctor?.id ? { id: props.doctor.id, ...payload } : payload,
    });

    if (res?.status || res?.data) {
      const resultData = res?.data || {};
      const doctorItem = {
        ...(props.doctor?.id ? props.doctor : { status: true, is_active: true, schedules: [] }),
        ...resultData,
        name_ar: arName,
        name_en: enName,
        name: isRtl.value ? arName : enName,
        phone: form.value.phone?.trim() || resultData.phone || resultData.user?.phone || null,
        user: resultData.user || null,
        avatar: resultData.avatar || form.value.avatar || null,
        clinic: matchedClinic || resultData.clinic,
        clinic_id: form.value.clinic_id,
        clinic_consultation_status: clinicStatus,
        consultation_fee: numConsultation,
        home_consultation_status: homeStatus,
        home_consultation_fee: numHomeFee,
        online_consultation_status: onlineStatus,
        online_consultation_fee: numOnlineFee,
        slot_duration: numSlotDuration,
        description_ar: cleanDescAr,
        description_en: cleanDescEn,
      };

      if (props.doctor?.id) {
        emit('updated', doctorItem);
        toast.success(t('Doctor updated successfully!'));
        close();
      } else {
        createdDoctorId.value = resultData.id || doctorItem.id;
        createdDoctorData.value = doctorItem;
        syncFeeFormFromDoctor(doctorItem);
        emit('created', doctorItem);
        toast.success(t('Doctor registered! Now set the pricing.'));
        currentStep.value = 2;
      }
    }
  } catch (err: any) {
    toast.error(err?.message || (props.doctor?.id ? t('Failed to update doctor') : t('Failed to register doctor')));
  }
};

const handleSaveFees = async () => {
  if (!activeDoctorId.value || loading.value) return;

  try {
    const payload: Record<string, any> = { id: activeDoctorId.value };
    for (const mode of feeModes) {
      for (const kind of feeKinds) {
        const statusKey = `${mode.key}_${kind.key}_status`;
        const feeKey = `${mode.key}_${kind.key}_fee`;
        const enabled = Boolean(feeForm.value[statusKey]);
        payload[statusKey] = enabled;
        payload[feeKey] = enabled && feeForm.value[feeKey] !== '' && feeForm.value[feeKey] !== null
          ? Number(feeForm.value[feeKey])
          : 0;
      }
    }

    const res = await api.apiRequest({
      service: 'ADMIN_UPDATE_DOCTOR_FEES',
      payload,
    });

    if (res?.status || res?.data) {
      const savedFee = res?.data || payload;
      const baseDoc = props.doctor?.id ? props.doctor : (createdDoctorData.value || {});
      emit('updated', {
        ...baseDoc,
        id: activeDoctorId.value,
        doctor_fee: savedFee,
        clinic_consultation_status: savedFee.clinic_consultation_status,
        consultation_fee: savedFee.clinic_consultation_fee,
        home_consultation_status: savedFee.home_consultation_status,
        home_consultation_fee: savedFee.home_consultation_fee,
        online_consultation_status: savedFee.online_consultation_status,
        online_consultation_fee: savedFee.online_consultation_fee,
      });
      toast.success(t('Doctor prices saved successfully!'));
      close();
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to save doctor prices'));
  }
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.clinics,
  (newClinics) => {
    if (newClinics && newClinics.length > 0) {
      clinics.value = newClinics.map((c: any) => ({
        ...c,
        name: getClinicDisplayName(c),
      }));
    }
  },
  { deep: true, immediate: true }
);

watch(
  () => props.doctor,
  (val) => {
    if (val) {
      form.value = {
        name_ar: val.name_ar || val.name || '',
        name_en: val.name_en || '',
        phone: val.user?.phone || val.phone || '',
        password: '',
        avatar: val.avatar || val.user?.avatar || val.avatar_url || '',
        clinic_id: val.clinic?.id || val.clinic_id || '',
        clinic_consultation_status: val.clinic_consultation_status !== undefined ? Boolean(val.clinic_consultation_status) : true,
        consultation_fee: val.consultation_fee !== undefined && val.consultation_fee !== null ? Number(val.consultation_fee) : '',
        home_consultation_status: Boolean(val.home_consultation_status),
        home_consultation_fee: val.home_consultation_fee !== undefined && val.home_consultation_fee !== null ? Number(val.home_consultation_fee) : '',
        online_consultation_status: Boolean(val.online_consultation_status),
        online_consultation_fee: val.online_consultation_fee !== undefined && val.online_consultation_fee !== null ? Number(val.online_consultation_fee) : '',
        slot_duration: val.slot_duration !== undefined && val.slot_duration !== null ? Number(val.slot_duration) : '',
        description_ar: val.description_ar || '',
        description_en: val.description_en || '',
      };
    } else {
      form.value = {
        name_ar: '',
        name_en: '',
        phone: '',
        password: '',
        avatar: '',
        clinic_id: clinics.value[0]?.id || '',
        clinic_consultation_status: true,
        consultation_fee: '',
        home_consultation_status: false,
        home_consultation_fee: '',
        online_consultation_status: false,
        online_consultation_fee: '',
        slot_duration: '',
        description_ar: '',
        description_en: '',
      };
    }
  },
  { immediate: true }
);

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      registerModalOpen();
      isClinicDropdownOpen.value = false;

      // 1. Sync from props.clinics if provided
      if (props.clinics && props.clinics.length > 0) {
        clinics.value = props.clinics.map((c: any) => ({
          ...c,
          name: getClinicDisplayName(c),
        }));
      }

      // 2. Always fetch fresh clinics list from server so newly added clinics appear immediately
      ADMIN_CLINICS();

      // 3. Populate Form
      currentStep.value = 1;
      createdDoctorId.value = null;
      createdDoctorData.value = null;
      if (props.doctor) {
        syncFeeFormFromDoctor(props.doctor);
        form.value = {
          name_ar: props.doctor.name_ar || props.doctor.name || '',
          name_en: props.doctor.name_en || '',
          phone: props.doctor.user?.phone || props.doctor.phone || '',
          password: '',
          avatar: props.doctor.avatar || props.doctor.user?.avatar || props.doctor.avatar_url || '',
          clinic_id: props.doctor.clinic?.id || props.doctor.clinic_id || '',
          clinic_consultation_status: props.doctor.clinic_consultation_status !== undefined ? Boolean(props.doctor.clinic_consultation_status) : true,
          consultation_fee: props.doctor.consultation_fee !== undefined && props.doctor.consultation_fee !== null ? Number(props.doctor.consultation_fee) : '',
          home_consultation_status: Boolean(props.doctor.home_consultation_status),
          home_consultation_fee: props.doctor.home_consultation_fee !== undefined && props.doctor.home_consultation_fee !== null ? Number(props.doctor.home_consultation_fee) : '',
          online_consultation_status: Boolean(props.doctor.online_consultation_status),
          online_consultation_fee: props.doctor.online_consultation_fee !== undefined && props.doctor.online_consultation_fee !== null ? Number(props.doctor.online_consultation_fee) : '',
          slot_duration: props.doctor.slot_duration !== undefined && props.doctor.slot_duration !== null ? Number(props.doctor.slot_duration) : '',
          description_ar: props.doctor.description_ar || '',
          description_en: props.doctor.description_en || '',
        };
      } else {
        syncFeeFormFromDoctor(null);
        const defaultClinicId = (props.clinics && props.clinics[0]?.id) || clinics.value[0]?.id || '';
        form.value = {
          name_ar: '',
          name_en: '',
          phone: '',
          password: '',
          avatar: '',
          clinic_id: defaultClinicId,
          clinic_consultation_status: true,
          consultation_fee: '',
          home_consultation_status: false,
          home_consultation_fee: '',
          online_consultation_status: false,
          online_consultation_fee: '',
          slot_duration: '',
          description_ar: '',
          description_en: '',
        };
      }
    } else {
      registerModalClose();
    }
  },
  { immediate: true }
);

watch(
  () => props.clinics,
  (newClinics) => {
    if (Array.isArray(newClinics) && newClinics.length > 0) {
      clinics.value = newClinics.map((c: any) => ({
        ...c,
        name: getClinicDisplayName(c),
      }));
      if (!form.value.clinic_id && clinics.value.length > 0) {
        form.value.clinic_id = clinics.value[0].id;
      }
    }
  },
  { deep: true }
);

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  ADMIN_CLINICS();
});

onUnmounted(() => {
  if (props.isOpen) {
    registerModalClose();
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.modal-sheet {
  width: 100%;
  max-width: 480px;
  height: 88dvh;
  max-height: 88dvh;
  background: var(--unity-surface);
  border-radius: 28px 28px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.12);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  direction: rtl;

  .modal-header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--unity-border-light);
    background: var(--unity-surface);
    margin-bottom: 0;

    .header-title {
      display: flex;
      align-items: center;
      gap: 10px;

      i {
        font-size: 1.25rem;
        color: var(--unity-primary);
        background: var(--unity-primary-light);
        border: 1px solid var(--unity-primary-border);
        padding: 8px;
        border-radius: 12px;
      }

      h4 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 800;
        color: var(--unity-text-main);
      }
    }

    .btn-close {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      color: var(--unity-text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;

      &:hover {
        background: var(--unity-border);
        color: var(--unity-text-main);
      }
    }
  }

  .doctor-form {
    display: flex;
    flex-direction: column;
    flex: 1;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    width: 100%;

    .form-body {
      flex: 1 1 auto;
      overflow-y: auto;
      min-height: 0;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      -webkit-overflow-scrolling: touch;

    .avatar-upload-section {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px 14px;
      background: var(--unity-bg);
      border: 1.5px dashed var(--unity-border);
      border-radius: 18px;
      cursor: pointer;
      user-select: none;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

      &:hover {
        border-color: var(--unity-primary);
        background: #f0fdf4;
      }

      &:active {
        transform: scale(0.995);
      }

      .avatar-preview-wrapper {
        position: relative;
        width: 64px;
        height: 64px;
        flex-shrink: 0;

        .avatar-preview-img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--unity-primary);
          box-shadow: 0 4px 12px rgba(var(--unity-accent-rgb), 0.15);
        }

        .avatar-preview-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: var(--unity-surface);
          border: 1.5px solid var(--unity-border);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          font-size: 1.6rem;
        }

        .btn-avatar-camera {
          position: absolute;
          bottom: -2px;
          inset-inline-start: -2px;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: var(--unity-primary);
          color: #ffffff;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
          transition: transform 0.2s;

          &:hover {
            transform: scale(1.1);
          }
        }

        .btn-avatar-trash {
          position: absolute;
          top: -2px;
          inset-inline-end: -2px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #ef4444;
          color: #ffffff;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
          transition: transform 0.2s;

          &:hover {
            transform: scale(1.1);
          }
        }
      }

      .avatar-info-hint {
        display: flex;
        flex-direction: column;
        gap: 2px;
        text-align: right;
        flex: 1;

        .avatar-label {
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--unity-text-main);
        }

        .avatar-subtext {
          font-size: 0.75rem;
          color: var(--unity-text-muted);
        }
      }

      .hidden-file-input {
        display: none;
      }
    }

    .two-col-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      width: 100%;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      text-align: right;
      min-width: 0;

      label {
        font-size: 0.78rem;
        font-weight: 500;
        color: var(--unity-text-muted);

        .required {
          color: #ef4444;
          margin-inline-start: 2px;
        }
      }

      .input-shell {
        display: flex;
        align-items: center;
        gap: 10px;
        background: var(--unity-bg);
        border: 1.5px solid var(--unity-border);
        border-radius: 14px;
        padding: 0 14px;
        height: 48px;
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        transition: border-color 0.2s;

        i {
          color: var(--unity-text-dim);
          font-size: 1rem;
          flex-shrink: 0;
        }

        input {
          flex: 1;
          min-width: 0;
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          font-size: 0.88rem;
          color: var(--unity-text-main);
          font-family: inherit;
        }
      }

      .textarea-shell {
        width: 100%;
        background: var(--unity-bg);
        border: 1.5px solid var(--unity-border);
        border-radius: 14px;
        padding: 10px 14px;
        font-size: 0.88rem;
        color: var(--unity-text-main);
        font-family: inherit;
        outline: none;
        resize: none;
        box-sizing: border-box;
        transition: border-color 0.2s;

        &:focus {
          border-color: var(--unity-primary);
        }
      }

      .custom-select-shell {
        position: relative;
        width: 100%;
        box-sizing: border-box;

        .select-trigger-btn {
          width: 100%;
          height: 48px;
          background: var(--unity-bg);
          border: 1.5px solid var(--unity-border);
          border-radius: 14px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: inherit;
          font-family: inherit;

          &:hover,
          &:focus {
            border-color: var(--unity-primary);
          }

          .trigger-label-group {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;

            i {
              color: var(--unity-text-dim);
              font-size: 1rem;
              flex-shrink: 0;
            }

            .selected-text {
              font-size: 0.88rem;
              font-weight: 600;
              color: var(--unity-text-main);
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;

              &.is-placeholder {
                color: var(--unity-text-muted);
                font-weight: normal;
              }
            }
          }

          .chevron-icon {
            font-size: 0.8rem;
            color: var(--unity-text-dim);
            transition: transform 0.2s ease;
            flex-shrink: 0;

            &.rotated {
              transform: rotate(180deg);
            }
          }
        }

        &.is-open .select-trigger-btn {
          border-color: var(--unity-primary);
          box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.12);
        }

        .dropdown-menu-list {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          width: 100%;
          max-height: 190px;
          overflow-y: auto;
          background: var(--unity-surface);
          border: 1.5px solid var(--unity-border);
          border-radius: 14px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
          z-index: 50;
          padding: 6px;
          box-sizing: border-box;

          &.dropdown-rtl {
            direction: rtl;
            text-align: right;
          }

          &.dropdown-ltr {
            direction: ltr;
            text-align: left;
          }

          .dropdown-option-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 12px;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.15s ease;

            .option-content {
              display: flex;
              align-items: center;
              gap: 8px;

              .clinic-bullet {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: var(--unity-text-dim);
                transition: background 0.15s;
              }

              .clinic-name {
                font-size: 0.86rem;
                font-weight: 600;
                color: var(--unity-text-main);
              }
            }

            .check-icon {
              color: var(--unity-primary);
              font-size: 0.85rem;
            }

            &:hover {
              background: var(--unity-bg);
            }

            &.is-selected {
              background: rgba(var(--unity-primary-rgb), 0.08);

              .clinic-bullet {
                background: var(--unity-primary);
              }

              .clinic-name {
                color: var(--unity-primary);
                font-weight: 700;
              }
            }
          }

          .empty-clinics-hint {
            padding: 12px;
            text-align: center;
            font-size: 0.8rem;
            color: var(--unity-text-muted);
          }
        }
      }
    }
  }

  .consult-section-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-bg);
    transition: border-color 0.2s ease, background 0.2s ease;

    &.is-enabled {
      border-color: rgba(var(--unity-primary-rgb), 0.35);
      background: var(--unity-surface);
    }

    .consult-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;

      .section-title-group {
        display: flex;
        align-items: center;
        gap: 8px;

        .section-icon {
          width: 30px;
          height: 30px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;

          &.clinic {
            background: var(--unity-primary-light);
            color: var(--unity-primary);
          }

          &.home {
            background: rgba(var(--unity-terracotta-rgb), 0.14);
            color: var(--unity-terracotta);
          }

          &.online {
            background: rgba(var(--unity-slate-rgb), 0.14);
            color: var(--unity-slate);
          }
        }

        .section-title {
          font-size: 0.84rem;
          font-weight: 700;
          color: var(--unity-text-main);
        }
      }
    }

    .unity-switch {
      position: relative;
      display: inline-block;
      width: 42px;
      height: 24px;
      flex-shrink: 0;
      cursor: pointer;

      input {
        opacity: 0;
        width: 0;
        height: 0;
      }

      .switch-slider {
        position: absolute;
        inset: 0;
        background: var(--unity-border);
        border-radius: 999px;
        transition: 0.2s ease;

        &::before {
          content: '';
          position: absolute;
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background: #ffffff;
          border-radius: 50%;
          transition: 0.2s ease;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
        }
      }

      input:checked + .switch-slider {
        background: var(--unity-primary);

        &::before {
          transform: translateX(18px);
        }
      }
    }
  }

  .modal-actions {
    flex: 0 0 auto;
    width: 100%;
    box-sizing: border-box;
    padding: 14px 20px max(20px, env(safe-area-inset-bottom, 20px));
    border-top: 1px solid var(--unity-border);
    background: var(--unity-surface);
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 10;
    margin-top: auto;

    button {
      height: 48px;
      border-radius: 12px;
      font-size: 0.90rem;
      font-weight: 700;
      cursor: pointer;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .btn-submit {
      flex: 1;
      width: 100%;
      background: var(--unity-primary);
      color: #fff;
      box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.25);

      &:hover:not(:disabled) {
        background: var(--unity-primary-dark);
      }

      &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    }

    .btn-skip {
      flex: 0 0 auto;
      padding: 0 18px;
      background: var(--unity-bg);
      color: var(--unity-text-main);
      border: 1.5px solid var(--unity-border);

      &:hover:not(:disabled) {
        background: var(--unity-surface);
      }
    }
  }

  .step2-welcome-banner {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(4, 120, 87, 0.08);
    border: 1px solid rgba(4, 120, 87, 0.22);
    color: var(--unity-primary);
    font-size: 0.82rem;
    font-weight: 700;
  }

  .fee-kinds-list {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .fee-kind-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 12px;
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);

      &.is-inactive {
        .fee-kind-label,
        .fee-input-shell {
          opacity: 0.55;
        }
      }

      .fee-kind-toggle {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 105px;
        cursor: pointer;
        user-select: none;

        .fee-kind-label {
          font-size: 0.84rem;
          font-weight: 700;
          color: var(--unity-text-main);
        }
      }

      .fee-input-shell {
        flex: 1;
        max-width: 155px;
        height: 40px;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;
        border-radius: 10px;
        border: 1.5px solid var(--unity-border);
        background: var(--unity-surface);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;

        &:focus-within {
          border-color: var(--unity-primary);
          box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.12);
        }

        input {
          flex: 1;
          min-width: 0;
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          font-family: inherit;
          font-size: 0.86rem;
          font-weight: 700;
          color: var(--unity-text-main);
          text-align: end;

          &:disabled {
            cursor: not-allowed;
          }
        }

        .currency-unit {
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--unity-text-dim);
          flex-shrink: 0;
        }
      }
    }
  }
}

  .doctor-steps-bar {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-bottom: 1px solid var(--unity-border);
    background: var(--unity-bg);

    .step-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 12px;
      border-radius: 10px;
      border: 1.5px solid transparent;
      background: transparent;
      color: var(--unity-text-dim);
      font-size: 0.80rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;

      .step-badge {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.72rem;
        background: var(--unity-border);
        color: var(--unity-text-main);
      }

      &.is-active {
        background: var(--unity-surface);
        border-color: var(--unity-primary);
        color: var(--unity-primary);

        .step-badge {
          background: var(--unity-primary);
          color: #ffffff;
        }
      }

      &.is-done .step-badge {
        background: var(--unity-primary);
        color: #ffffff;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .step-line {
      flex: 1;
      height: 2px;
      background: var(--unity-border);
      border-radius: 999px;

      &.is-active {
        background: var(--unity-primary);
      }
    }
  }
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
</style>
