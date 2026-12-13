<template>
  <div class="admin-booking-card-wrapper">
    <!-- ============================================== -->
    <!-- Main Card Body                                 -->
    <!-- ============================================== -->
    <div class="admin-booking-card" :class="{ 'is-expanded': isExpanded }">
      <!-- ============================================== -->
      <!-- Top Floating Badges Bar (Half in, half out)    -->
      <!-- ============================================== -->
      <div class="card-floating-badges-bar">
        <!-- 1. Booking Type & Mode Badges -->
        <span v-if="isExamination" class="floating-badge badge-type type-exam">
          {{ t('Medical Exam') }}
        </span>
        <template v-else>
          <span class="floating-badge badge-type" :class="`mode-${consultationMode}`">
            <i :class="consultationModeIcon"></i>
            <span>{{ consultationModeLabel }}</span>
          </span>
          <span class="floating-badge badge-type" :class="`kind-${bookingServiceKind}`">
            {{ bookingServiceKindLabel }}
          </span>
        </template>

        <!-- 2. Booking Status Badge (Clickable to change status directly) -->
        <span 
          class="floating-badge badge-status is-clickable" 
          :class="getStatusClass(booking.status)"
          :title="t('Change Status')"
          @click.stop="emit('change-status', booking)"
        >
          <span>{{ getStatusLabel(booking.status) }}</span>
          <i class="pi pi-chevron-down pill-chevron"></i>
        </span>

        <!-- 3. Payment Status Badge -->
        <span 
          class="floating-badge badge-payment is-clickable" 
          :class="paymentStatusClass"
          :title="t('Change Payment Status')"
          @click.stop="emit('change-payment-status', booking)"
        >
          <i :class="isPaid ? 'pi pi-check-circle' : 'pi pi-clock'"></i>
          <span>{{ paymentStatusLabel }}</span>
          <i class="pi pi-chevron-down pill-chevron"></i>
        </span>

        <!-- 4. Unverified / Outside Account Warning Badge -->
        <span
          v-if="booking.booked_outside_account"
          class="floating-badge badge-outside-account"
          :title="t('Booked without signing in — may need verification')"
        >
          <i class="pi pi-exclamation-triangle"></i>
          <span>{{ t('Booked Outside Account') }}</span>
        </span>
      </div>

      <!-- Card Header Row (Click to toggle accordion)   -->
      <div class="booking-header-row" @click="toggleExpand">
        <!-- Right Side: Patient Avatar & Details -->
        <div class="patient-cell">
          <div class="avatar-wrap">
            <img v-if="booking.avatar" :src="resolveAvatar(booking.avatar)" :alt="booking.patient_name" class="avatar-img" />
            <div v-else class="initial-avatar">
              <span>{{ patientInitial }}</span>
            </div>
          </div>

          <div class="patient-info">
            <div class="patient-name-row">
              <h5 class="patient-name">{{ booking.patient_name || t('Patient') }}</h5>
            </div>
            <div class="phone-subline" @click.stop>
              <template v-if="displayPhone">
                <i class="pi pi-phone phone-sub-icon"></i>
                <span class="phone-number" dir="ltr">{{ displayPhone }}</span>
                <button 
                  type="button" 
                  class="phone-copy-btn" 
                  :class="{ copied: hasCopiedPhone }"
                  :title="t('Copy phone number')" 
                  :aria-label="t('Copy phone number')"
                  @click.stop="copyPhone(displayPhone)"
                >
                  <i class="pi" :class="hasCopiedPhone ? 'pi-check' : 'pi-copy'"></i>
                </button>
              </template>
              <template v-else>
                <i class="pi pi-phone phone-sub-icon"></i>
                <span class="phone-number-empty">{{ t('No phone number') }}</span>
              </template>
            </div>
          </div>
        </div>

        <!-- Left Side: Expand Chevron Button -->
        <div class="meta-cell" @click.stop>
          <button 
            type="button" 
            class="expand-btn" 
            :aria-label="isExpanded ? 'Collapse' : 'Expand'"
            @click.stop="toggleExpand"
          >
            <i :class="isExpanded ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"></i>
          </button>
        </div>
      </div>

    <!-- ============================================== -->
    <!-- Expanded Body (Visible when isExpanded is true)-->
    <!-- ============================================== -->
    <div v-if="isExpanded" class="booking-expanded-body">
      <!-- Doctor / Examination & Schedule Banner -->
      <div class="details-info-box">
        <div class="info-item" v-if="booking.doctor_name">
          <div class="info-icon"><i class="pi pi-user"></i></div>
          <div class="info-content">
            <strong class="info-val">{{ doctorTitle }}</strong>
          </div>
        </div>
        <div class="info-item" v-else>
          <div class="info-icon"><AppExamIcon :size="14" /></div>
          <div class="info-content">
            <strong class="info-val">{{ serviceTitle }}</strong>
          </div>
        </div>

        <div v-if="formattedBookingDate" class="info-item">
          <div class="info-icon"><i class="pi pi-calendar"></i></div>
          <div class="info-content">
            <strong class="info-val">{{ formattedBookingDate }}</strong>
          </div>
        </div>

        <div class="info-item">
          <div class="info-icon"><i class="pi pi-clock"></i></div>
          <div class="info-content">
            <strong class="info-val">{{ formatTime(booking.time || booking.time_badge) }}</strong>
          </div>
        </div>
      </div>

      <!-- Finance & Payment Bar -->
      <div class="finance-bar">
        <div 
          class="payment-method-badge is-clickable"
          :title="t('Change Payment Status')"
          @click.stop="emit('change-payment-status', booking)"
        >
          <i :class="booking.payment_method === 'paymob' || booking.payment_method === 'card' ? 'pi pi-credit-card' : 'pi pi-wallet'"></i>
          <span>{{ getPaymentMethodLabel(booking.payment_method) }}</span>
          <i class="pi pi-pencil edit-icon-subtle"></i>
        </div>
        <div class="price-badge">
          <span class="price-val">{{ booking.price || 0 }}</span>
          <span class="currency">{{ t('EGP') }}</span>
        </div>
      </div>

      <!-- Prescription / Reschedule / Contact Quick Actions -->
      <div
        v-if="displayPhone || booking.prescription_image || (booking.status !== 'completed' && booking.status !== 'cancelled')"
        class="expanded-actions-row"
      >
        <div v-if="displayPhone" class="actions-group">
          <a
            :href="'tel:' + displayPhone"
            class="btn-expanded-action is-call"
            :title="t('Call')"
            :aria-label="t('Call')"
            @click.stop
          >
            <i class="pi pi-phone"></i>
          </a>
          <a
            :href="whatsappUrl(displayPhone)"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-expanded-action is-whatsapp"
            title="WhatsApp"
            aria-label="WhatsApp"
            @click.stop
          >
            <i class="pi pi-whatsapp"></i>
          </a>
        </div>
        <div
          v-if="booking.prescription_image || (booking.status !== 'completed' && booking.status !== 'cancelled')"
          class="actions-group is-end"
        >
          <button
            v-if="booking.prescription_image"
            type="button"
            class="btn-expanded-action is-rx"
            :title="t('View Prescription')"
            :aria-label="t('View Prescription')"
            @click.stop="showRxLightbox = true"
          >
            <i class="pi pi-image"></i>
          </button>
          <button
            v-if="booking.status !== 'completed' && booking.status !== 'cancelled'"
            type="button"
            class="btn-expanded-action is-edit"
            :title="t('Modify Slot')"
            :aria-label="t('Modify Slot')"
            @click.stop="emit('reschedule', booking)"
          >
            <i class="pi pi-calendar-plus"></i>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Prescription Lightbox -->
  <Teleport to="body">
    <div v-if="showRxLightbox && booking.prescription_image" class="rx-lightbox-backdrop" @click="showRxLightbox = false">
      <div class="rx-lightbox-sheet" @click.stop>
        <div class="rx-lightbox-header">
          <h5>{{ t('View Prescription') }} — {{ booking.patient_name }}</h5>
          <button type="button" class="rx-close-btn" @click="showRxLightbox = false">
            <i class="pi pi-times"></i>
          </button>
        </div>
        <div class="rx-lightbox-body">
          <img :src="booking.prescription_image" alt="Prescription" />
          <div v-if="booking.notes" class="rx-notes-box">
            <div class="rx-notes-head">
              <i class="pi pi-align-right"></i>
              <span>{{ t('Patient Notes') }}</span>
            </div>
            <p class="rx-notes-text">{{ booking.notes }}</p>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useAppToast } from '@shared/composables/useAppToast';
import AppExamIcon from '@shared/components/common/AppExamIcon.vue';

const props = withDefaults(
  defineProps<{
    booking: any;
    initiallyExpanded?: boolean;
  }>(),
  {
    initiallyExpanded: false,
  }
);

const emit = defineEmits<{
  (e: 'reschedule', booking: any): void;
  (e: 'download-invoice', booking: any): void;
  (e: 'approve', booking: any): void;
  (e: 'complete', booking: any): void;
  (e: 'cancel', booking: any): void;
  (e: 'change-status', booking: any): void;
  (e: 'change-payment-status', booking: any): void;
  (e: 'open-options', booking: any): void;
}>();

const { t, isRtl } = useI18n();
const toast = useAppToast();

// 2. Data (refs, reactive state)
const isExpanded = ref(props.initiallyExpanded);
const hasCopiedPhone = ref(false);
const showRxLightbox = ref(false);
let copyTimeout: any = null;

// 3. Computed (computed properties)
const displayPhone = computed(() => {
  return props.booking?.patient_phone || props.booking?.phone || props.booking?.patient?.phone || '';
});
const patientInitial = computed(() => {
  const name = props.booking?.patient_name || '';
  return name.trim().charAt(0) || 'م';
});

const isExamination = computed(() => {
  return Boolean(
    props.booking?.is_examination || 
    props.booking?.examination_id || 
    (!props.booking?.doctor_name && props.booking?.clinic_name)
  );
});

const consultationMode = computed(() => {
  if (props.booking?.consultation_type === 'online' || props.booking?.meeting_link) return 'online';
  if (props.booking?.consultation_type === 'home') return 'home';
  return 'clinic';
});

const consultationModeLabel = computed(() => {
  if (consultationMode.value === 'online') return t('Online Mode');
  if (consultationMode.value === 'home') return t('Home Mode');
  return t('Clinic Mode');
});

const consultationModeIcon = computed(() => {
  if (consultationMode.value === 'online') return 'pi pi-video';
  if (consultationMode.value === 'home') return 'pi pi-home';
  return 'pi pi-building';
});

const bookingServiceKind = computed<'consultation' | 'follow_up' | 'session'>(() => {
  const kind = String(props.booking?.service_kind || props.booking?.raw?.service_kind || '').toLowerCase();
  if (kind === 'follow_up') return 'follow_up';
  if (kind === 'session') return 'session';
  if (kind === 'consultation') return 'consultation';

  const noteText = `${props.booking?.notes || ''} ${props.booking?.raw?.invoice?.notes || ''}`;
  if (noteText.includes('استشارة') || /follow[\s-]?up/i.test(noteText)) return 'follow_up';
  if (noteText.includes('جلسة') || /session/i.test(noteText)) return 'session';
  return 'consultation';
});

const bookingServiceKindLabel = computed(() => {
  if (bookingServiceKind.value === 'follow_up') return t('Follow-up');
  if (bookingServiceKind.value === 'session') return t('Session');
  return t('Consultation');
});

const isPaid = computed(() => {
  return Boolean(
    props.booking?.is_paid === true || 
    props.booking?.payment_status === 'paid' || 
    props.booking?.invoice?.status === 'paid'
  );
});

const paymentStatus = computed(() => {
  if (isPaid.value) return 'paid';
  const raw = String(props.booking?.payment_status || props.booking?.invoice?.status || '').toLowerCase();
  if (raw === 'refunded') return 'refunded';
  if (raw === 'failed') return 'failed';
  return 'pending';
});

const paymentStatusLabel = computed(() => {
  switch (paymentStatus.value) {
    case 'paid':
      return t('Paid Status');
    case 'refunded':
      return t('Refunded');
    case 'failed':
      return t('Failed');
    default:
      return t('Unpaid Status');
  }
});

const paymentStatusClass = computed(() => {
  return paymentStatus.value;
});

const serviceTitle = computed(() => {
  return props.booking?.examination_name || props.booking?.clinic_name || props.booking?.doctor_name || t('General Clinic');
});

const doctorTitle = computed(() => {
  const name = props.booking?.doctor_name || '';
  if (!name) return '';
  return name.startsWith('د.') ? name : `د. ${name}`;
});

// 4. Methods (functions, handlers)
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

const whatsappUrl = (phone: string) => {
  let digits = String(phone || '').replace(/[^\d]/g, '');
  if (digits.startsWith('0')) {
    digits = '20' + digits.slice(1);
  }
  return `https://wa.me/${digits}`;
};

const copyPhone = async (phone: string) => {
  if (!phone) return;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(phone);
    } else {
      const input = document.createElement('input');
      input.value = phone;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    hasCopiedPhone.value = true;
    toast.success(t('Phone copied to clipboard!'));
    clearTimeout(copyTimeout);
    copyTimeout = setTimeout(() => {
      hasCopiedPhone.value = false;
    }, 2000);
  } catch (err) {
    // silently fail
  }
};

const formatSingleTime = (timeStr?: string) => {
  if (!timeStr) return '';
  const trimmed = String(timeStr).trim();
  const parts = trimmed.split(':');
  if (parts.length < 2) return trimmed;
  let h = parseInt(parts[0], 10);
  const m = parts[1].slice(0, 2);
  if (isNaN(h)) return trimmed;
  const period = h >= 12 ? (isRtl.value ? 'م' : 'PM') : (isRtl.value ? 'ص' : 'AM');
  h = h % 12;
  if (h === 0) h = 12;
  const hPadded = h.toString().padStart(2, '0');
  return `${hPadded}:${m} ${period}`;
};

const formatTime = (timeStr?: string) => {
  if (!timeStr) return '';
  const str = String(timeStr).trim();
  if (str.includes('-')) {
    const [start, end] = str.split('-');
    return `${formatSingleTime(start)} - ${formatSingleTime(end)}`;
  }
  return formatSingleTime(str);
};

const formattedBookingDate = computed(() => {
  const raw = props.booking?.date;
  if (!raw) return '';
  const str = String(raw).trim();
  const ymd = str.includes('T') ? str.split('T')[0] : str;
  const parsed = new Date(`${ymd}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return ymd;
  return parsed.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
});

const getStatusLabel = (status?: string) => {
  if (status === 'confirmed') return t('Confirmed Status');
  if (status === 'cancelled') return t('Cancelled Status');
  if (status === 'completed') return t('Completed Status');
  return t('Pending Status');
};

const getStatusClass = (status?: string) => {
  if (status === 'confirmed') return 'status-confirmed';
  if (status === 'cancelled') return 'status-cancelled';
  if (status === 'completed') return 'status-completed';
  return 'status-pending';
};

const getPaymentMethodLabel = (method?: string) => {
  if (!method) return t('Cash on Arrival');
  const m = String(method).toLowerCase();
  if (m === 'cash') return t('Cash on Arrival');
  if (m === 'paymob' || m === 'online' || m === 'card') return t('Electronic Payment');
  return method;
};

const resolveAvatar = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/')) {
    return url;
  }
  const config = useRuntimeConfig();
  const baseUrl = config.public?.API_URL || config.public?.apiUrl || 'http://localhost:4000';
  return `${baseUrl}${url}`;
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onUnmounted(() => {
  if (copyTimeout) clearTimeout(copyTimeout);
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-booking-card-wrapper {
  display: flex;
  flex-direction: column;
  padding-top: 14px;
  margin-bottom: 14px;
  position: relative;
  direction: rtl;

  :global([dir='ltr']) &,
  :global(html:not([dir='rtl'])) & {
    direction: ltr;
  }

  .admin-booking-card {
    background: var(--unity-surface);
    border: 1px solid var(--unity-border);
    border-radius: 20px;
    padding: 30px 16px 14px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
    display: flex;
    flex-direction: column;
    position: relative;
    transition: all 0.25s ease;
    margin-bottom: 0;

    &.is-expanded {
      border-color: #cbd5e1;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.06);
    }

    // Top Floating Badges Bar (Half in, half out: top border overlap)
    // Centered horizontally across the top edge of the card
    .card-floating-badges-bar {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translate(-50%, -50%);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      max-width: calc(100% - 16px);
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
        line-height: 1;
        white-space: nowrap;
        box-shadow: none;
        transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);

        i {
          font-size: 0.64rem;
          opacity: 0.85;
        }

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .pill-chevron {
          font-size: 0.46rem !important;
          margin-inline-start: 1px;
          opacity: 0.65;
          transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s;
        }

        // Clickable Button-Like States
        &.is-clickable {
          cursor: pointer;
          user-select: none;

          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
            filter: brightness(0.98);

            .pill-chevron {
              transform: translateY(1px);
              opacity: 1;
            }
          }

          &:active {
            transform: translateY(0) scale(0.97);
            box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
          }
        }

        // 1. Type Badges
        &.badge-type {
          &.type-consult {
            background: var(--unity-primary-light);
            color: var(--unity-primary);
            border: 1.5px solid var(--unity-primary-border);
          }

          &.type-exam {
            background: #f0f9ff;
            color: #0284c7;
            border: 1.5px solid #bae6fd;
          }

          &.mode-clinic {
            background: #ecfdf5;
            color: #047857;
            border: 1px solid #a7f3d0;
          }

          &.mode-online {
            background: #eff6ff;
            color: #0284c7;
            border: 1px solid #bae6fd;
          }

          &.mode-home {
            background: #fff7ed;
            color: #c2410c;
            border: 1px solid #fed7aa;
          }

          &.kind-consultation {
            background: #f0fdfa;
            color: #0f766e;
            border: 1px solid #99f6e4;
          }

          &.kind-follow_up {
            background: #eef2ff;
            color: #4338ca;
            border: 1px solid #c7d2fe;
          }

          &.kind-session {
            background: #fff1f2;
            color: #be123c;
            border: 1px solid #fecdd3;
          }

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            &.type-consult {
              background: rgba(var(--unity-accent-rgb), 0.16);
              color: var(--unity-accent-light);
              border-color: rgba(var(--unity-accent-rgb), 0.35);
            }

            &.type-exam {
              background: rgba(2, 132, 199, 0.16);
              color: #38bdf8;
              border-color: rgba(2, 132, 199, 0.35);
            }
          }
        }

        // 2. Booking Status Badges (compact size matching other badges)
        &.badge-outside-account {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        &.badge-status {
          font-weight: 700;

          &.status-pending {
            background: var(--unity-surface);
            color: #6d28d9;
            border: 1px solid rgba(124, 58, 237, 0.24);

            .dot {
              background: #7c3aed;
            }
          }

          &.status-confirmed {
            background: var(--unity-surface);
            color: var(--unity-primary);
            border: 1px solid rgba(var(--unity-primary-rgb), 0.24);

            .dot {
              background: var(--unity-accent);
            }
          }

          &.status-completed {
            background: var(--unity-surface);
            color: #15803d;
            border: 1px solid rgba(34, 197, 94, 0.26);

            .dot {
              background: #22c55e;
            }
          }

          &.status-cancelled {
            background: var(--unity-surface);
            color: #b91c1c;
            border: 1px solid rgba(239, 68, 68, 0.24);

            .dot {
              background: #ef4444;
            }
          }

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            &.status-pending {
              background: rgba(124, 58, 237, 0.18);
              color: #a78bfa;
              border-color: rgba(124, 58, 237, 0.35);

              .dot {
                background: #a78bfa;
                box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.25);
              }
            }

            &.status-confirmed {
              background: rgba(var(--unity-accent-rgb), 0.16);
              color: var(--unity-accent-light);
              border-color: rgba(var(--unity-accent-rgb), 0.35);

              .dot {
                background: var(--unity-accent-light);
                box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.25);
              }
            }

            &.status-completed {
              background: rgba(34, 197, 94, 0.16);
              color: #4ade80;
              border-color: rgba(34, 197, 94, 0.35);

              .dot {
                background: #4ade80;
                box-shadow: 0 0 0 2px rgba(74, 222, 128, 0.25);
              }
            }

            &.status-cancelled {
              background: rgba(239, 68, 68, 0.16);
              color: #f87171;
              border-color: rgba(239, 68, 68, 0.35);

              .dot {
                background: #f87171;
                box-shadow: 0 0 0 2px rgba(248, 113, 113, 0.25);
              }
            }
          }
        }

        // 3. Payment Status Badges
        &.badge-payment {
          &.paid {
            background: var(--unity-surface);
            color: var(--unity-primary);
            border: 1px solid rgba(var(--unity-primary-rgb), 0.22);
          }

          &.pending {
            background: var(--unity-surface);
            color: var(--unity-text-muted);
            border: 1px solid rgba(217, 119, 6, 0.24);
          }

          &.refunded {
            background: var(--unity-surface);
            color: #0369a1;
            border: 1px solid rgba(2, 132, 199, 0.22);
          }

          &.failed {
            background: var(--unity-surface);
            color: #b91c1c;
            border: 1px solid rgba(239, 68, 68, 0.22);
          }

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            &.paid {
              background: rgba(var(--unity-accent-rgb), 0.16);
              color: var(--unity-accent-light);
              border-color: rgba(var(--unity-accent-rgb), 0.35);
            }

            &.pending {
              background: rgba(245, 158, 11, 0.16);
              color: #fbbf24;
              border-color: rgba(245, 158, 11, 0.35);
            }

            &.refunded {
              background: rgba(59, 130, 246, 0.16);
              color: #60a5fa;
              border-color: rgba(59, 130, 246, 0.35);
            }

            &.failed {
              background: rgba(239, 68, 68, 0.16);
              color: #f87171;
              border-color: rgba(239, 68, 68, 0.35);
            }
          }
        }
      }
    }

    &.is-expanded {
      border-color: #cbd5e1;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.06);

      :global([data-theme='dark']) &,
      :global(html.dark) & {
        border-color: #374151;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.4);
      }
    }

    // 1. Header Row
    .booking-header-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      cursor: pointer;
      user-select: none;

      .patient-cell {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
        flex: 1;

        .avatar-wrap {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          flex-shrink: 0;
          overflow: hidden;

          .avatar-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .initial-avatar {
            width: 100%;
            height: 100%;
            background: var(--unity-primary-light);
            color: var(--unity-primary);
            border: 1px solid var(--unity-primary-border);
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.15rem;
            font-weight: 800;

            :global([data-theme='dark']) &,
            :global(html.dark) & {
              background: rgba(var(--unity-accent-rgb), 0.14);
              border-color: rgba(var(--unity-accent-rgb), 0.28);
              color: var(--unity-accent-light);
            }
          }
        }

        .patient-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;

          .patient-name-row {
            display: flex;
            align-items: center;
            gap: 8px;

            .patient-name {
              font-size: 0.96rem;
              font-weight: 800;
              color: var(--unity-text-main);
              margin: 0;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }

          .phone-subline {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 3px;
            cursor: default;

            .phone-sub-icon {
              font-size: 0.72rem;
              color: var(--unity-primary);
              flex-shrink: 0;
            }

            .phone-number {
              font-size: 0.78rem;
              font-weight: 700;
              color: var(--unity-text-muted);
              letter-spacing: 0.3px;

              :global([data-theme='dark']) &,
              :global(html.dark) & {
                color: #9ca3af;
              }
            }

            .phone-number-empty {
              font-size: 0.74rem;
              color: var(--unity-text-dim);
            }

            .phone-copy-btn {
              width: 22px;
              height: 22px;
              border-radius: 6px;
              background: #f1f5f9;
              border: 1px solid #e2e8f0;
              color: #64748b;
              display: flex;
              align-items: center;
              justify-content: center;
              cursor: pointer;
              padding: 0;
              transition: all 0.2s ease;
              font-size: 0.70rem;

              &:hover {
                background: #e2e8f0;
                color: #0f172a;
              }

              &.copied {
                background: var(--unity-primary-light);
                color: var(--unity-primary);
                border-color: var(--unity-primary-border);
              }

              :global([data-theme='dark']) &,
              :global(html.dark) & {
                background: #1f2937;
                border-color: #374151;
                color: #9ca3af;

                &:hover {
                  background: #374151;
                  color: #f9fafb;
                }

                &.copied {
                  background: rgba(var(--unity-accent-rgb), 0.16);
                  color: var(--unity-accent-light);
                  border-color: rgba(var(--unity-accent-rgb), 0.35);
                }
              }
            }

            .phone-action-btn {
              width: 22px;
              height: 22px;
              border-radius: 6px;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              text-decoration: none;
              font-size: 0.70rem;
              transition: all 0.2s ease;

              &.is-call {
                background: rgba(var(--unity-primary-rgb), 0.1);
                border: 1px solid rgba(var(--unity-primary-rgb), 0.22);
                color: var(--unity-primary);

                &:hover {
                  background: var(--unity-primary);
                  color: #ffffff;
                }
              }

              &.is-whatsapp {
                background: rgba(22, 163, 74, 0.1);
                border: 1px solid rgba(22, 163, 74, 0.24);
                color: #16a34a;

                &:hover {
                  background: #16a34a;
                  color: #ffffff;
                }
              }
            }
          }
        }
      }

      .meta-cell {
        display: flex;
        align-items: center;
        flex-shrink: 0;

        .expand-btn {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: transparent;
          border: 1px solid transparent;
          color: #94a3b8;
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;

          &:hover {
            background: var(--unity-bg);
            border-color: var(--unity-border);
            color: var(--unity-text-main);
          }

          &:active {
            transform: scale(0.92);
          }
        }
      }
    }
  }

  // 2. Expanded Body
  .booking-expanded-body {
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px dashed var(--unity-border);
    display: flex;
    flex-direction: column;
    gap: 12px;

    .details-info-box {
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      border-radius: 14px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;

      :global([data-theme='dark']) &,
      :global(html.dark) & {
        background: #090d16;
        border-color: #1f2937;
      }

      .info-item {
        display: flex;
        align-items: center;
        gap: 8px;

        .info-icon {
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: #e2e8f0;
          color: #334155;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.74rem;
          flex-shrink: 0;

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            background: #1f2937;
            color: #9ca3af;
          }
        }

        .info-content {
          display: flex;
          flex-direction: column;
          min-width: 0;

          .info-label {
            font-size: 0.68rem;
            color: var(--unity-text-dim);
            font-weight: 600;

            :global([data-theme='dark']) &,
            :global(html.dark) & {
              color: #9ca3af;
            }
          }

          .info-val {
            font-size: 0.78rem;
            color: var(--unity-text-main);
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;

            :global([data-theme='dark']) &,
            :global(html.dark) & {
              color: #f9fafb;
            }
          }

          .info-subval {
            font-size: 0.70rem;
            color: var(--unity-text-dim);
            font-weight: 600;

            :global([data-theme='dark']) &,
            :global(html.dark) & {
              color: #9ca3af;
            }
          }
        }
      }
    }

    .finance-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      background: var(--unity-surface);
      border: 1px solid var(--unity-border);
      border-radius: 11px;

      :global([data-theme='dark']) &,
      :global(html.dark) & {
        background: #111827;
        border-color: #1f2937;
      }

      .payment-method-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.74rem;
        font-weight: 500;
        color: var(--unity-text-main);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          color: #f9fafb;
        }

        &.is-clickable {
          cursor: pointer;
          padding: 2px 6px;
          border-radius: 8px;
          transition: all 0.15s ease;

          &:hover {
            background: var(--unity-bg);
            color: var(--unity-primary);

            :global([data-theme='dark']) &,
            :global(html.dark) & {
              background: #1f2937;
              color: var(--unity-accent-light);
            }

            .edit-icon-subtle {
              opacity: 1;
              color: var(--unity-primary);

              :global([data-theme='dark']) &,
              :global(html.dark) & {
                color: var(--unity-accent-light);
              }
            }
          }
        }

        .edit-icon-subtle {
          font-size: 0.66rem;
          color: var(--unity-text-dim);
          opacity: 0.65;
          margin-inline-start: 2px;
          transition: all 0.15s ease;
        }

        i {
          color: var(--unity-accent);
          font-size: 0.8rem;
        }

        .payment-pill {
          font-size: 0.68rem;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: 5px;
          margin-inline-start: 4px;

          &.paid {
            background: var(--unity-primary-light);
            color: var(--unity-primary);
            border: 1px solid var(--unity-primary-border);
          }

          &.pending {
            background: #fff7ed;
            color: #c2410c;
            border: 1px solid #fed7aa;
          }

          &.refunded {
            background: #eff6ff;
            color: #1d4ed8;
            border: 1px solid #bfdbfe;
          }

          &.failed {
            background: #fef2f2;
            color: #b91c1c;
            border: 1px solid #fecaca;
          }

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            &.paid { background: rgba(var(--unity-accent-rgb), 0.16); color: var(--unity-accent-light); border-color: rgba(var(--unity-accent-rgb), 0.35); }
            &.pending { background: rgba(245, 158, 11, 0.16); color: #fbbf24; border-color: rgba(245, 158, 11, 0.35); }
            &.refunded { background: rgba(59, 130, 246, 0.16); color: #60a5fa; border-color: rgba(59, 130, 246, 0.35); }
            &.failed { background: rgba(239, 68, 68, 0.16); color: #f87171; border-color: rgba(239, 68, 68, 0.35); }
          }
        }
      }

      .price-badge {
        display: inline-flex;
        align-items: baseline;
        gap: 4px;

        .price-val {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--unity-primary);
        }

        .currency {
          font-size: 0.66rem;
          font-weight: 600;
          color: var(--unity-text-dim);
        }
      }
    }
  }

  .meet-admin-strip {
    margin-top: 10px;
    width: 100%;

    .btn-join-meet-admin {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 10px 14px;
      background: #0284c7;
      color: #ffffff;
      font-size: 0.88rem;
      font-weight: 700;
      border-radius: 12px;
      text-decoration: none;
      transition: all 0.2s ease;
      box-shadow: 0 4px 12px rgba(2, 132, 199, 0.2);

      &:hover {
        background: #0369a1;
        transform: translateY(-1px);
      }

      i {
        font-size: 1rem;
      }
    }
  }
}

.expanded-actions-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
}

.actions-group {
  display: flex;
  align-items: center;
  gap: 8px;

  &.is-end {
    margin-inline-start: auto;
  }
}

.btn-expanded-action {
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 11px;
  font-size: 0.96rem;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s ease;

  &.is-call {
    background: rgba(var(--unity-primary-rgb), 0.08);
    color: var(--unity-primary);
    border-color: rgba(var(--unity-primary-rgb), 0.22);

    :global([data-theme='dark']) &,
    :global(html.dark) & {
      background: rgba(var(--unity-accent-rgb), 0.14);
      color: var(--unity-accent-light);
      border-color: rgba(var(--unity-accent-rgb), 0.28);
    }
  }

  &.is-whatsapp {
    background: rgba(22, 163, 74, 0.09);
    color: #16a34a;
    border-color: rgba(22, 163, 74, 0.24);

    :global([data-theme='dark']) &,
    :global(html.dark) & {
      background: rgba(34, 197, 94, 0.14);
      color: #4ade80;
      border-color: rgba(34, 197, 94, 0.28);
    }
  }

  &.is-rx {
    background: rgba(124, 58, 237, 0.08);
    color: #6d28d9;
    border-color: rgba(124, 58, 237, 0.22);

    :global([data-theme='dark']) &,
    :global(html.dark) & {
      background: rgba(167, 139, 250, 0.14);
      color: #c4b5fd;
      border-color: rgba(167, 139, 250, 0.28);
    }
  }

  &.is-edit {
    background: rgba(var(--unity-primary-rgb), 0.08);
    color: var(--unity-primary);
    border-color: rgba(var(--unity-primary-rgb), 0.22);

    :global([data-theme='dark']) &,
    :global(html.dark) & {
      background: rgba(var(--unity-accent-rgb), 0.14);
      color: var(--unity-accent-light);
      border-color: rgba(var(--unity-accent-rgb), 0.28);
    }
  }
}

.rx-lightbox-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(4px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.rx-lightbox-sheet {
  width: 100%;
  max-width: 420px;
  max-height: 85dvh;
  background: var(--unity-surface);
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.rx-lightbox-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--unity-border);

  h5 {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 800;
    color: var(--unity-text-main);
  }

  .rx-close-btn {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
}

.rx-lightbox-body {
  padding: 12px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;

  img {
    width: 100%;
    max-height: 62dvh;
    object-fit: contain;
    border-radius: 12px;
  }

  .rx-notes-box {
    background: var(--unity-bg);
    border: 1px solid var(--unity-border);
    border-radius: 12px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;

    .rx-notes-head {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--unity-primary);
    }

    .rx-notes-text {
      margin: 0;
      font-size: 0.85rem;
      line-height: 1.5;
      color: var(--unity-text-main);
      white-space: pre-wrap;
      word-break: break-word;
    }
  }
}
</style>
