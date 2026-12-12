import { ref } from 'vue';
import { useAuthStore } from '@shared/stores/auth';

export interface BookingFlowOptions {
  doctor?: any;
  service?: any;
  examination?: any;
  date?: string;
  slot?: any;
  type?: 'consultation' | 'examination';
  consultationType?: 'clinic' | 'online' | 'home';
  appointment?: any;
}

const isQuickBookOpen = ref(false);
const isBookingFlowOpen = ref(false);
const isNotificationOpen = ref(false);
const isQuickLoginOpen = ref(false);
const quickLoginInitialMode = ref<'login' | 'register'>('login');
const pendingBookingOptions = ref<BookingFlowOptions | null>(null);
const pendingBookingSubmit = ref<((authResult?: any) => Promise<void> | void) | null>(null);
const pendingRedirect = ref<string | null>(null);

const activeDoctor = ref<any>(null);
const activeService = ref<any>(null);
const activeDate = ref<string>('');
const activeSlot = ref<any>(null);
const activeType = ref<'consultation'>('consultation');
const activeConsultationType = ref<'clinic' | 'online' | 'home'>('clinic');
const activeAppointment = ref<any>(null);

export function useBookingModal() {
  const openQuickBook = () => {
    isQuickBookOpen.value = true;
  };

  const closeQuickBook = () => {
    isQuickBookOpen.value = false;
  };

  const openBookingFlow = (options: BookingFlowOptions = {}) => {
    const isExam = options.type === 'examination' || Boolean(options.examination || options.service);
    activeDoctor.value = isExam ? (options.doctor || null) : (options.doctor !== undefined ? options.doctor : (options.appointment?.doctor || null));
    activeService.value = options.service || options.examination || options.appointment?.examination || options.appointment?.offer || null;
    activeDate.value = options.date || (options.appointment?.date ? new Date(options.appointment.date).toISOString().split('T')[0] : '');
    activeSlot.value = options.slot || (options.appointment?.start_time ? { start_time: options.appointment.start_time, end_time: options.appointment.end_time } : null);
    activeType.value = (options.type as any) || (isExam ? 'examination' : (options.appointment?.type || 'consultation'));
    activeConsultationType.value = options.consultationType || (options.appointment?.consultation_type as any) || 'clinic';
    activeAppointment.value = options.appointment || null;
    isBookingFlowOpen.value = true;
  };

  const requestAuthBeforeSubmit = (options: BookingFlowOptions, onAuthenticated: (authResult?: any) => Promise<void> | void) => {
    pendingBookingOptions.value = options;
    pendingBookingSubmit.value = onAuthenticated;
    quickLoginInitialMode.value = 'login';
    isQuickLoginOpen.value = true;
  };

  const openQuickLogin = (options: { mode?: 'login' | 'register'; redirect?: string } = {}) => {
    quickLoginInitialMode.value = options.mode || 'login';
    pendingRedirect.value = options.redirect || null;
    isQuickLoginOpen.value = true;
  };

  const closeQuickLogin = () => {
    isQuickLoginOpen.value = false;
    pendingBookingOptions.value = null;
    pendingBookingSubmit.value = null;
    pendingRedirect.value = null;
  };

  const resumePendingBooking = (authResult?: any) => {
    const pending = pendingBookingOptions.value;
    const submitCb = pendingBookingSubmit.value;
    const redirect = pendingRedirect.value;
    isQuickLoginOpen.value = false;
    pendingBookingOptions.value = null;
    pendingBookingSubmit.value = null;
    pendingRedirect.value = null;
    if (submitCb) {
      submitCb(authResult);
      return null;
    }
    if (pending) {
      openBookingFlow(pending);
      return null;
    }
    return redirect;
  };

  const closeBookingFlow = () => {
    isBookingFlowOpen.value = false;
    activeDoctor.value = null;
    activeService.value = null;
    activeDate.value = '';
    activeSlot.value = null;
    activeConsultationType.value = 'clinic';
    activeAppointment.value = null;
  };

  const openNotifications = () => {
    isNotificationOpen.value = true;
  };

  const closeNotifications = () => {
    isNotificationOpen.value = false;
  };

  return {
    isQuickBookOpen,
    isBookingFlowOpen,
    isNotificationOpen,
    isQuickLoginOpen,
    quickLoginInitialMode,
    pendingBookingOptions,
    pendingRedirect,
    activeDoctor,
    activeService,
    activeDate,
    activeSlot,
    activeType,
    activeConsultationType,
    activeAppointment,
    openQuickBook,
    closeQuickBook,
    openBookingFlow,
    closeBookingFlow,
    openQuickLogin,
    closeQuickLogin,
    requestAuthBeforeSubmit,
    resumePendingBooking,
    openNotifications,
    closeNotifications,
  };
}

