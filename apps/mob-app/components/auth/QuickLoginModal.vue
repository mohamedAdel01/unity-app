<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="quick-login-backdrop" @click="close">
        <div class="quick-login-sheet" @click.stop>
          <div class="sheet-pill"></div>

          <!-- Header -->
          <div class="sheet-header">
            <div class="header-badge">
              <i :class="mode === 'forgot' ? 'pi pi-key' : 'pi pi-shield'"></i>
            </div>
            <div class="header-text">
              <h3>{{ mode === 'forgot' ? t('Reset Password') : t('Quick Sign In') }}</h3>
              <p>
                {{
                  mode === 'forgot'
                    ? t('Enter your registered phone number to receive a verification code.')
                    : pendingBooking
                      ? t('Sign in quickly to complete your booking')
                      : t('Sign in or create an account to continue')
                }}
              </p>
            </div>
            <button type="button" class="close-btn" :aria-label="t('Close')" @click="close">
              <i class="pi pi-times"></i>
            </button>
          </div>

          <!-- Pending Booking Preview Chip -->
          <div v-if="pendingItemTitle && mode !== 'forgot'" class="pending-booking-chip">
            <div class="chip-icon">
              <i :class="pendingItemIcon"></i>
            </div>
            <div class="chip-info">
              <span class="chip-label">{{ t('Booking item') }}</span>
              <strong class="chip-title">{{ pendingItemTitle }}</strong>
            </div>
            <i :class="[isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right', 'chip-arrow']"></i>
          </div>

          <!-- Mode Switcher (Sign In / Create Account) -->
          <div v-if="mode !== 'forgot'" class="mode-tabs">
            <button
              type="button"
              class="mode-tab"
              :class="{ active: mode === 'login' }"
              @click="mode = 'login'"
            >
              <i class="pi pi-sign-in"></i>
              <span>{{ t('Sign In') }}</span>
            </button>
            <button
              type="button"
              class="mode-tab"
              :class="{ active: mode === 'register' }"
              @click="mode = 'register'"
            >
              <i class="pi pi-user-plus"></i>
              <span>{{ t('Create Account') }}</span>
            </button>
          </div>

          <!-- Login Form -->
          <form v-if="mode === 'login'" class="quick-auth-form" autocomplete="off" @submit.prevent="handleLogin">
            <div class="input-field-group">
              <label class="field-label">{{ t('Phone Number') }}</label>
              <AppPhoneInput
                v-model="loginForm.phone"
                :required="true"
                @valid="(val) => (isLoginPhoneValid = val)"
              />
            </div>

            <div class="input-field-group">
              <label class="field-label">{{ t('Password') }}</label>
              <div class="input-shell">
                <i class="pi pi-lock field-icon"></i>
                <input
                  v-model="loginForm.password"
                  :type="showLoginPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  required
                  autocomplete="new-password"
                  autocorrect="off"
                  autocapitalize="off"
                  spellcheck="false"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-bwignore="true"
                  data-form-type="other"
                />
                <button
                  type="button"
                  class="eye-toggle-btn"
                  :aria-label="showLoginPassword ? t('Hide') : t('Show')"
                  @click="showLoginPassword = !showLoginPassword"
                >
                  <i :class="showLoginPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
                </button>
              </div>
            </div>

            <div class="forgot-row">
              <button type="button" class="forgot-link" @click="mode = 'forgot'">
                {{ t('Forgot Password?') }}
              </button>
            </div>

            <button
              type="submit"
              class="submit-action-btn"
              :disabled="isSubmitting || !loginForm.phone || !loginForm.password"
            >
              <i v-if="isSubmitting" class="pi pi-spin pi-spinner"></i>
              <template v-else>
                <span>{{ pendingBooking ? t('Sign In & Continue Booking') : t('Sign In') }}</span>
                <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
              </template>
            </button>
          </form>

          <!-- Forgot Password (Embedded In-Modal Flow) -->
          <ForgotPasswordCard
            v-else-if="mode === 'forgot'"
            :embedded="true"
            @back-to-login="mode = 'login'"
            @reset-success="mode = 'login'"
          />

          <!-- Quick Register Form -->
          <form v-else class="quick-auth-form" autocomplete="off" @submit.prevent="handleRegister">
            <div class="input-field-group">
              <label class="field-label">{{ t('Full Name') }}</label>
              <div class="input-shell">
                <i class="pi pi-user field-icon"></i>
                <input
                  v-model="registerForm.name"
                  type="text"
                  :placeholder="t('Full Name')"
                  required
                  minlength="2"
                  autocomplete="off"
                  autocorrect="off"
                  autocapitalize="off"
                  spellcheck="false"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-bwignore="true"
                />
              </div>
            </div>

            <div class="input-field-group">
              <label class="field-label">{{ t('Phone Number') }}</label>
              <AppPhoneInput
                v-model="registerForm.phone"
                :required="true"
                @valid="(val) => (isRegisterPhoneValid = val)"
              />
            </div>

            <div class="input-field-group">
              <label class="field-label">{{ t('Password') }}</label>
              <div class="input-shell">
                <i class="pi pi-lock field-icon"></i>
                <input
                  v-model="registerForm.password"
                  :type="showRegisterPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  required
                  minlength="6"
                  autocomplete="new-password"
                  autocorrect="off"
                  autocapitalize="off"
                  spellcheck="false"
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-bwignore="true"
                  data-form-type="other"
                />
                <button
                  type="button"
                  class="eye-toggle-btn"
                  :aria-label="showRegisterPassword ? t('Hide') : t('Show')"
                  @click="showRegisterPassword = !showRegisterPassword"
                >
                  <i :class="showRegisterPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              class="submit-action-btn"
              :disabled="isSubmitting || !isRegisterValid"
            >
              <i v-if="isSubmitting" class="pi pi-spin pi-spinner"></i>
              <template v-else>
                <span>{{ pendingBooking ? t('Create Account & Continue') : t('Create Account') }}</span>
                <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
              </template>
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useI18n } from '@shared/composables/useI18n';
import { useAppToast } from '@shared/composables/useAppToast';
import { useGlobalStore } from '@shared/stores/global';
import { useAuthStore } from '@shared/stores/auth';
import { useModalState } from '@shared/composables/useModalState';
import type { BookingFlowOptions } from '@shared/composables/useBookingModal';
import AppPhoneInput from '@shared/components/common/AppPhoneInput.vue';
import ForgotPasswordCard from './ForgotPasswordCard.vue';

const props = defineProps<{
  modelValue: boolean;
  pendingBooking?: BookingFlowOptions | null;
  initialMode?: 'login' | 'register';
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'authenticated', user: any): void;
}>();

const router = useRouter();
const api = useUnityApi();
const { t, isRtl } = useI18n();
const toast = useAppToast();
const globalStore = useGlobalStore();
const authStore = useAuthStore();
const { registerModalOpen, registerModalClose } = useModalState();

// 2. Data (refs, reactive state)
const mode = ref<'login' | 'register' | 'forgot'>('login');
const showLoginPassword = ref(false);
const showRegisterPassword = ref(false);
const isLoginPhoneValid = ref(false);
const isRegisterPhoneValid = ref(false);
const hasRegisteredModal = ref(false);

const loginForm = ref({
  phone: '',
  password: '',
});

const registerForm = ref({
  name: '',
  phone: '',
  password: '',
});

// 3. Computed (computed properties)
const isSubmitting = computed(() => {
  return (
    globalStore.loading.includes('LOGIN') ||
    globalStore.loading.includes('login') ||
    globalStore.loading.includes('REGISTER') ||
    globalStore.loading.includes('register')
  );
});

const isRegisterValid = computed(() => {
  return (
    registerForm.value.name.trim().length >= 2 &&
    isRegisterPhoneValid.value &&
    registerForm.value.password.length >= 6
  );
});

const pendingItemIcon = computed(() => {
  const pending = props.pendingBooking;
  if (!pending) return 'pi pi-calendar';
  if (pending.service?.is_offer) return 'pi pi-tag';
  if (pending.type === 'examination' || pending.examination || pending.service) return 'pi pi-heart-fill';
  return 'pi pi-user-md';
});

const pendingItemTitle = computed(() => {
  const pending = props.pendingBooking;
  if (!pending) return '';
  if (pending.service?.is_offer) {
    const o = pending.service;
    return isRtl.value ? (o.title_ar || o.title || o.title_en || '') : (o.title_en || o.title || o.title_ar || '');
  }
  const exam = pending.service || pending.examination;
  if (exam) {
    return isRtl.value ? (exam.name_ar || exam.name || exam.name_en || '') : (exam.name_en || exam.name || exam.name_ar || '');
  }
  const doc = pending.doctor;
  if (doc) {
    return isRtl.value ? (doc.name_ar || doc.name || doc.user?.name || doc.name_en || '') : (doc.name_en || doc.name || doc.user?.name || doc.name_ar || '');
  }
  return '';
});

// 4. Methods (functions, handlers)
const close = () => {
  emit('update:modelValue', false);
};

const handleSuccessUser = (user: any) => {
  if (user?.role === 'admin') {
    close();
    router.push('/admin');
    return;
  }
  if (user?.role === 'receptionist') {
    close();
    router.push('/admin/appointments');
    return;
  }
  emit('authenticated', user);
};

const handleLogin = async () => {
  if (!loginForm.value.phone || !loginForm.value.password) return;
  if (!isLoginPhoneValid.value) {
    toast.error(t('Please enter a valid phone number'));
    return;
  }
  try {
    const res = await api.apiRequest({
      module: 'auth',
      service: 'LOGIN',
      payload: {
        phone: loginForm.value.phone,
        password: loginForm.value.password,
      },
      pinia: true,
    });
    if (res?.status && res?.data?.user) {
      toast.success(t('Welcome back!'));
      handleSuccessUser(res.data.user);
    }
  } catch (err: any) {
    toast.error(err?.message ? t(err.message) : t('Login failed'));
  }
};

const handleRegister = async () => {
  if (!isRegisterValid.value || isSubmitting.value) return;
  try {
    const res = await api.apiRequest({
      module: 'auth',
      service: 'REGISTER',
      payload: {
        name: registerForm.value.name.trim(),
        phone: registerForm.value.phone.trim(),
        password: registerForm.value.password,
      },
      pinia: true,
    });
    if (res?.status && res?.data?.user) {
      toast.success(t('Account created successfully!'));
      handleSuccessUser(res.data.user);
    }
  } catch (err: any) {
    toast.error(err?.message ? t(err.message) : t('Failed to create account'));
  }
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      mode.value = props.initialMode || 'login';
      loginForm.value = { phone: '', password: '' };
      registerForm.value = { name: '', phone: '', password: '' };
      showLoginPassword.value = false;
      showRegisterPassword.value = false;
      if (!hasRegisteredModal.value) {
        registerModalOpen();
        hasRegisteredModal.value = true;
      }
    } else if (hasRegisteredModal.value) {
      registerModalClose();
      hasRegisteredModal.value = false;
    }
  },
  { immediate: true }
);

// 6. Hooks (onMounted, onUnmounted, etc.)
onUnmounted(() => {
  if (hasRegisteredModal.value) {
    registerModalClose();
    hasRegisteredModal.value = false;
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.quick-login-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(6px);
  z-index: 10020;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @media (min-width: 640px) {
    align-items: center;
    padding: 20px;
  }
}

.quick-login-sheet {
  width: 100%;
  max-width: 440px;
  max-height: 90dvh;
  overflow-y: auto;
  background: var(--unity-surface);
  border-radius: 26px 26px 0 0;
  padding: 12px 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.2);

  @media (min-width: 640px) {
    border-radius: 24px;
    padding: 18px 20px 22px;
  }
}

.sheet-pill {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--unity-border);
  margin: 0 auto 2px;

  @media (min-width: 640px) {
    display: none;
  }
}

.sheet-header {
  display: flex;
  align-items: center;
  gap: 10px;

  .header-badge {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: rgba(4, 120, 87, 0.12);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    flex-shrink: 0;
  }

  .header-text {
    flex: 1;
    min-width: 0;

    h3 {
      margin: 0;
      font-size: 0.94rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }

    p {
      margin: 2px 0 0;
      font-size: 0.78rem;
      color: var(--unity-text-dim);
      line-height: 1.35;
    }
  }

  .close-btn {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-dim);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
  }
}

.pending-booking-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--unity-bg);
  border: 1px solid var(--unity-border);

  .chip-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: rgba(4, 120, 87, 0.1);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.95rem;
    flex-shrink: 0;
  }

  .chip-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;

    .chip-label {
      font-size: 0.72rem;
      color: var(--unity-text-dim);
      font-weight: 600;
    }

    .chip-title {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--unity-text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .chip-arrow {
    font-size: 0.85rem;
    color: var(--unity-primary);
    flex-shrink: 0;
  }
}

.mode-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  border-radius: 14px;
  background: var(--unity-bg);
  border: 1px solid var(--unity-border);

  .mode-tab {
    height: 38px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--unity-text-dim);
    font-size: 0.82rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
      background: var(--unity-surface);
      color: var(--unity-primary);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    }
  }
}

.quick-auth-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.input-field-group {
  display: flex;
  flex-direction: column;
  gap: 5px;

  .field-label {
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--unity-text-main);
  }

  .input-shell {
    position: relative;
    display: flex;
    align-items: center;
    height: 44px;
    padding: 0 12px;
    background: var(--unity-bg);
    border: 1.5px solid var(--unity-border);
    border-radius: 12px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;

    &:focus-within {
      border-color: var(--unity-primary);
      background: var(--unity-surface);
      box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.12);
    }

    .field-icon {
      color: var(--unity-text-dim);
      font-size: 0.92rem;
      margin-inline-end: 8px;
      flex-shrink: 0;
    }

    input {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: none;
      outline: none;
      background: transparent;
      color: var(--unity-text-main);
      font-size: 0.86rem;
      font-family: inherit;

      &::placeholder {
        color: var(--unity-text-dim);
        font-size: 0.82rem;
      }
    }

    .eye-toggle-btn {
      border: none;
      background: transparent;
      color: var(--unity-text-dim);
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}

.forgot-row {
  display: flex;
  justify-content: flex-end;

  .forgot-link {
    background: transparent;
    border: none;
    padding: 0;
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--unity-primary);
    text-decoration: none;
    cursor: pointer;
  }
}

.guest-password-hint {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 0.73rem;
  line-height: 1.45;
  color: var(--unity-text-dim);
  margin-top: 2px;

  i {
    font-size: 0.78rem;
    color: var(--unity-primary);
    margin-top: 2px;
    flex-shrink: 0;
  }
}

.submit-action-btn {
  margin-top: 2px;
  height: 46px;
  border: none;
  border-radius: 14px;
  background: var(--unity-primary);
  color: #ffffff;
  font-size: 0.86rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.15s ease;

  &:disabled {
    opacity: 0.48;
    cursor: not-allowed;
    pointer-events: none;
  }

  &:active:not(:disabled) {
    transform: scale(0.99);
  }
}
</style>
