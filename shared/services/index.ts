const toQuery = (filter?: any): string => {
  if (!filter || typeof filter !== 'object') return '';
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(filter)) {
    if (val !== undefined && val !== null && val !== '') {
      params.append(key, String(val));
    }
  }
  const str = params.toString();
  return str ? `?${str}` : '';
};

export default {
  // ==========================================
  // 1. AUTHENTICATION SERVICES
  // ==========================================
  async LOGIN({ API, payload }: { API: any; payload: any }) {
    return await API('auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async REGISTER({ API, payload }: { API: any; payload: any }) {
    return await API('auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async GUEST_CHECKOUT({ API, payload }: { API: any; payload: { name: string; phone: string; password?: string } }) {
    return await API('auth/guest-checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async SEND_VERIFICATION_OTP({ API, payload }: { API: any; payload: { phone: string } }) {
    return await API('auth/send-verification-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async VERIFY_MOBILE_OTP({ API, payload }: { API: any; payload: { phone: string; otp: string } }) {
    return await API('auth/verify-mobile-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async FORGOT_PASSWORD_REQUEST_OTP({ API, payload }: { API: any; payload: any }) {
    return await API('auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async FORGOT_PASSWORD_VERIFY_OTP({ API, payload }: { API: any; payload: any }) {
    return await API('auth/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async FORGOT_PASSWORD_RESET({ API, payload }: { API: any; payload: any }) {
    return await API('auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async GET_PROFILE({ API }: { API: any }) {
    return await API('auth/profile', {
      method: 'GET',
    });
  },

  async UPDATE_PROFILE({ API, payload }: { API: any; payload: any }) {
    return await API('auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async LOGOUT({ API }: { API: any }) {
    return await API('auth/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  async GOOGLE_TOKEN_LOGIN({ API, payload }: { API: any; payload: any }) {
    return await API('auth/google/token', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async APPLE_LOGIN({ API, payload }: { API: any; payload: any }) {
    return await API('auth/apple/native-callback', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 2. CLIENT CLINIC & MEDICAL SERVICES
  // ==========================================
  async CLINICS({ API, filter }: { API: any; filter?: { type?: string } }) {
    return await API(`client/clinics${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async CLINIC_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/clinics/${filter.id}`, {
      method: 'GET',
    });
  },

  async EXAMINATIONS({ API }: { API: any }) {
    return await API('client/examinations', {
      method: 'GET',
    });
  },

  async EXAMINATION_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/examinations/${filter.id}`, {
      method: 'GET',
    });
  },

  async SERVICES({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/examinations${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async SERVICE_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/examinations/${filter.id}`, {
      method: 'GET',
    });
  },

  async OFFERS({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/offers${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async OFFER_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/offers/${filter.id}`, {
      method: 'GET',
    });
  },

  async DOCTORS({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/doctors${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async DOCTOR_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/doctors/${filter.id}`, {
      method: 'GET',
    });
  },

  async DOCTOR_SLOTS({ API, filter }: { API: any; filter: { id: string | number; date: string; type?: string } }) {
    const params = new URLSearchParams();
    if (filter?.date) params.set('date', filter.date);
    if (filter?.type) params.set('type', filter.type);
    const qs = params.toString();
    return await API(`client/doctors/${filter.id}/slots${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  async DOCTOR_AVAILABLE_DAYS({ API, filter }: { API: any; filter: { id: string | number; days?: number; type?: string } }) {
    const params = new URLSearchParams();
    if (filter?.days) params.set('days', String(filter.days));
    if (filter?.type) params.set('type', filter.type);
    const qs = params.toString();
    return await API(`client/doctors/${filter.id}/available-days${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  // ==========================================
  // 3. CLIENT APPOINTMENTS & BOOKING
  // ==========================================
  async BOOK_APPOINTMENT({ API, payload }: { API: any; payload: any }) {
    const { guest_booking_token, ...bodyPayload } = payload || {};
    return await API('client/appointments', {
      method: 'POST',
      headers: guest_booking_token ? { Authorization: `Bearer ${guest_booking_token}` } : undefined,
      body: JSON.stringify(bodyPayload),
    });
  },

  async PATIENT_APPOINTMENTS({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/appointments${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async APPOINTMENT_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/appointments/${filter.id}`, {
      method: 'GET',
    });
  },

  async CANCEL_APPOINTMENT({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`client/appointments/${payload.id}/cancel`, {
      method: 'POST',
    });
  },

  async RESCHEDULE_APPOINTMENT({ API, filter, payload }: { API: any; filter: { id: string | number }; payload: any }) {
    return await API(`client/appointments/${filter.id}/reschedule`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 4. CLIENT PATIENT RECORDS, INVOICES & NOTIFICATIONS
  // ==========================================
  async PATIENT_RECORDS({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/patient/medical-records${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async PATIENT_INVOICES({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/patient/invoices${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async NOTIFICATIONS({ API, filter }: { API: any; filter?: any }) {
    return await API(`client/notifications${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async MARK_NOTIFICATION_READ({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`client/notifications/${payload.id}/read`, {
      method: 'PATCH',
    });
  },

  async MARK_ALL_NOTIFICATIONS_READ({ API }: { API: any }) {
    return await API('client/notifications/read-all', {
      method: 'PATCH',
    });
  },

  async CHATBOT_STATUS({ API }: { API: any }) {
    return await API('client/chatbot/status', {
      method: 'GET',
    });
  },

  async CHATBOT_MESSAGE({ API, payload }: { API: any; payload: { message: string; locale?: string; history?: Array<{ role: 'user' | 'assistant'; text: string }> } }) {
    return await API('client/chatbot/message', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async REGISTER_DEVICE_TOKEN({ API, payload }: { API: any; payload: { token: string; platform?: string } }) {
    return await API('client/notifications/device-token', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async UNREGISTER_DEVICE_TOKEN({ API, payload }: { API: any; payload: { token: string } }) {
    return await API('client/notifications/device-token', {
      method: 'DELETE',
      body: JSON.stringify(payload),
    });
  },

  async PAYMOB_INITIATE({ API, payload }: { API: any; payload: { invoice_id?: string | number; appointment_id?: string | number } }) {
    return await API('client/payments/paymob/initiate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async PAYMOB_CONFIRM({ API, payload }: { API: any; payload: { invoice_id?: string | number; appointment_id?: string | number } }) {
    return await API('client/payments/paymob/confirm', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async VERIFY_PROMOCODE({ API, payload }: { API: any; payload: { code: string; amount?: number } }) {
    return await API('client/payments/verify-promocode', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async INVOICE_STATUS({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`client/payments/invoice/${filter.id}`, {
      method: 'GET',
    });
  },

  // ==========================================
  // 5. ADMIN DASHBOARD & OVERVIEW
  // ==========================================
  async ADMIN_DASHBOARD({ API }: { API: any }) {
    return await API('admin/dashboard', {
      method: 'GET',
    });
  },

  // ==========================================
  // 6. ADMIN PATIENTS MANAGEMENT
  // ==========================================
  async ADMIN_PATIENTS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/patients${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_PATIENT_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`admin/patients/${filter.id}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_PATIENT({ API, payload }: { API: any; payload: { name: string; phone: string } }) {
    return await API('admin/patients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_PATIENT({ API, payload }: { API: any; payload: { id: string | number; name?: string; phone?: string; gender?: string; role?: string } }) {
    const { id, ...data } = payload;
    return await API(`admin/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_CHANGE_USER_ROLE({ API, payload }: { API: any; payload: { id: string | number; role: 'receptionist' | 'patient' } }) {
    return await API(`admin/patients/${payload.id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: payload.role }),
    });
  },

  // ==========================================
  // 6b. ADMIN USERS & ROLES MANAGEMENT
  // ==========================================
  async ADMIN_USERS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/users${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_UPDATE_USER_ROLE({ API, payload }: { API: any; payload: { id: string | number; role: 'admin' | 'receptionist' | 'patient' } }) {
    return await API(`admin/users/${payload.id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: payload.role }),
    });
  },

  async ADMIN_TOGGLE_USER_STATUS({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/users/${payload.id}/status`, {
      method: 'PATCH',
    });
  },

  // ==========================================
  // 6c. ADMIN HOLIDAYS & LEAVES MANAGEMENT
  // ==========================================
  async ADMIN_HOLIDAYS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/holidays${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_HOLIDAY({ API, payload }: { API: any; payload: any }) {
    return await API('admin/holidays', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_HOLIDAY({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/holidays/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_TOGGLE_HOLIDAY({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/holidays/${payload.id}/status`, {
      method: 'PATCH',
    });
  },

  async ADMIN_DELETE_HOLIDAY({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/holidays/${payload.id}`, {
      method: 'DELETE',
    });
  },

  async CLIENT_ACTIVE_HOLIDAYS({ API }: { API: any }) {
    return await API('client/holidays/active', {
      method: 'GET',
    });
  },

  async CREATE_PRESCRIPTION_REQUEST({ API, payload }: { API: any; payload: { image_url: string; preferred_date: string; preferred_time?: string; notes?: string } }) {
    return await API('client/appointments/prescription', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 7. ADMIN DOCTORS & SCHEDULES
  // ==========================================
  async ADMIN_DOCTORS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/doctors${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_DOCTOR_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`admin/doctors/${filter.id}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_DOCTOR({ API, payload }: { API: any; payload: any }) {
    return await API('admin/doctors', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_DOCTOR({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_UPDATE_DOCTOR_FEES({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/doctors/${id}/fees`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_DELETE_DOCTOR({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/doctors/${payload.id}`, {
      method: 'DELETE',
    });
  },

  async ADMIN_RESTORE_DOCTOR({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/doctors/${payload.id}/restore`, {
      method: 'PATCH',
    });
  },

  async ADMIN_TOGGLE_DOCTOR({ API, payload }: { API: any; payload: { id: string | number; status?: boolean; is_active?: boolean } }) {
    const statusVal = Boolean(payload.status !== undefined ? payload.status : payload.is_active);
    return await API(`admin/doctors/${payload.id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ status: statusVal }),
    });
  },

  async ADMIN_UPDATE_DOCTOR_SCHEDULES({ API, payload }: { API: any; payload: { id: string | number; schedules: any[] } }) {
    const { id, schedules } = payload;
    return await API(`admin/doctors/${id}/schedules`, {
      method: 'PUT',
      body: JSON.stringify({ schedules }),
    });
  },

  async ADMIN_TOGGLE_SCHEDULE({ API, payload }: { API: any; payload: { schedule_id: string | number } }) {
    return await API(`admin/doctors/schedules/${payload.schedule_id}/toggle`, {
      method: 'PATCH',
    });
  },

  // ==========================================
  // 8. ADMIN CLINICS MANAGEMENT
  // ==========================================
  async ADMIN_CLINICS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/clinics${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_CLINIC({ API, payload }: { API: any; payload: any }) {
    return await API('admin/clinics', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_CLINIC({ API, payload, filter }: { API: any; payload: { [key: string]: any }, filter: string }) {
    return await API(`admin/clinics/${filter}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_TOGGLE_CLINIC({ API, payload }: { API: any; payload: { id: string | number; is_active?: boolean } }) {
    return await API(`admin/clinics/${payload.id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 9. ADMIN MEDICAL EXAMINATIONS MANAGEMENT
  // ==========================================
  async ADMIN_EXAMINATION_CATEGORIES({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/examination-categories${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_EXAMINATION_CATEGORY({ API, payload }: { API: any; payload: any }) {
    return await API('admin/examination-categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_EXAMINATION_CATEGORY({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/examination-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_TOGGLE_EXAMINATION_CATEGORY({ API, payload }: { API: any; payload: { id: string | number; is_active?: boolean } }) {
    return await API(`admin/examination-categories/${payload.id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_DELETE_EXAMINATION_CATEGORY({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/examination-categories/${payload.id}`, {
      method: 'DELETE',
    });
  },

  async EXAMINATION_CATEGORIES({ API }: { API: any }) {
    return await API('client/examinations/categories', {
      method: 'GET',
    });
  },

  async MY_REFERRAL_INFO({ API }: { API: any }) {
    return await API('client/referral/me', {
      method: 'GET',
    });
  },

  async POINTS_HISTORY({ API }: { API: any }) {
    return await API('client/referral/points-history', {
      method: 'GET',
    });
  },

  async ADMIN_EXAMINATIONS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/examinations${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_EXAMINATION({ API, payload }: { API: any; payload: any }) {
    return await API('admin/examinations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_EXAMINATION({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/examinations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_TOGGLE_EXAMINATION({ API, payload }: { API: any; payload: { id: string | number; is_active?: boolean } }) {
    return await API(`admin/examinations/${payload.id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_DELETE_EXAMINATION({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/examinations/${payload.id}`, {
      method: 'DELETE',
    });
  },

  async ADMIN_EXAMINATION_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`admin/examinations/${filter.id}`, {
      method: 'GET',
    });
  },

  async ADMIN_UPDATE_EXAMINATION_SCHEDULE({ API, payload }: { API: any; payload: { id: string | number; schedules: any[] } }) {
    return await API(`admin/examinations/${payload.id}/schedule`, {
      method: 'PUT',
      body: JSON.stringify({ schedules: payload.schedules }),
    });
  },

  async EXAMINATION_SLOTS({ API, filter }: { API: any; filter: { id: string | number; date: string } }) {
    return await API(`client/examinations/${filter.id}/slots?date=${filter.date}`, {
      method: 'GET',
    });
  },

  async EXAMINATION_AVAILABLE_DAYS({ API, filter }: { API: any; filter: { id: string | number; days?: number } }) {
    const query = filter?.days ? `?days=${encodeURIComponent(filter.days)}` : '';
    return await API(`client/examinations/${filter.id}/available-days${query}`, {
      method: 'GET',
    });
  },

  // Aliases for Services
  async ADMIN_SERVICES({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/examinations${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_SERVICE({ API, payload }: { API: any; payload: any }) {
    return await API('admin/examinations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_SERVICE({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/examinations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_TOGGLE_SERVICE({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/examinations/${payload.id}/toggle`, {
      method: 'PATCH',
    });
  },

  async ADMIN_DELETE_SERVICE({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/examinations/${payload.id}`, {
      method: 'DELETE',
    });
  },

  // 9.5 ADMIN OFFERS & DEALS MANAGEMENT
  async ADMIN_OFFERS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/offers${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_UPLOAD_OFFER_IMAGE({ API, payload }: { API: any; payload: { image: string } }) {
    return await API('admin/offers/upload-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_CREATE_OFFER({ API, payload }: { API: any; payload: any }) {
    return await API('admin/offers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_OFFER({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    const { id, ...data } = payload;
    return await API(`admin/offers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async ADMIN_TOGGLE_OFFER({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/offers/${payload.id}/toggle`, {
      method: 'PATCH',
    });
  },

  async ADMIN_DELETE_OFFER({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/offers/${payload.id}`, {
      method: 'DELETE',
    });
  },

  // ==========================================
  // 10. ADMIN APPOINTMENTS MANAGEMENT
  // ==========================================
  async ADMIN_APPOINTMENTS({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/appointments${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_APPOINTMENT_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`admin/appointments/${filter.id}`, {
      method: 'GET',
    });
  },

  async ADMIN_BOOK_APPOINTMENT({ API, payload }: { API: any; payload: any }) {
    return await API('admin/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_APPOINTMENT_STATUS({ API, payload }: { API: any; payload: { id: string | number; status: string } }) {
    return await API(`admin/appointments/${payload.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: payload.status }),
    });
  },

  // ==========================================
  // 11. ADMIN BILLING & INVOICES
  // ==========================================
  async ADMIN_BILLING_INVOICES({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/billing/invoices${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_BILLING_STATS({ API }: { API: any }) {
    return await API('admin/billing/stats', {
      method: 'GET',
    });
  },

  async ADMIN_UPDATE_INVOICE_STATUS({ API, payload }: { API: any; payload: { id: string | number; status: string; payment_method?: string } }) {
    return await API(`admin/billing/invoices/${payload.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: payload.status, payment_method: payload.payment_method }),
    });
  },

  // ==========================================
  // 12. ADMIN NOTIFICATIONS
  // ==========================================
  async ADMIN_NOTIFICATIONS_HISTORY({ API }: { API: any }) {
    return await API('admin/notifications/history', {
      method: 'GET',
    });
  },

  async ADMIN_BROADCAST_NOTIFICATION({ API, payload }: { API: any; payload: { title: string; body: string } }) {
    return await API('admin/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_SEND_NOTIFICATION({ API, payload }: { API: any; payload: { user_id: string | number; title: string; body: string } }) {
    return await API('admin/notifications/send', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // 13. ADMIN PROMOCODES
  // ==========================================
  async ADMIN_PROMOCODES({ API, filter }: { API: any; filter?: any }) {
    return await API(`admin/promocodes${toQuery(filter)}`, {
      method: 'GET',
    });
  },

  async ADMIN_PROMOCODE_BY_ID({ API, filter }: { API: any; filter: { id: string | number } }) {
    return await API(`admin/promocodes/${filter.id}`, {
      method: 'GET',
    });
  },

  async ADMIN_CREATE_PROMOCODE({ API, payload }: { API: any; payload: any }) {
    return await API('admin/promocodes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_UPDATE_PROMOCODE({ API, payload }: { API: any; payload: { id: string | number; [key: string]: any } }) {
    return await API(`admin/promocodes/${payload.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async ADMIN_DELETE_PROMOCODE({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/promocodes/${payload.id}`, {
      method: 'DELETE',
    });
  },

  async ADMIN_TOGGLE_PROMOCODE({ API, payload }: { API: any; payload: { id: string | number } }) {
    return await API(`admin/promocodes/${payload.id}/toggle`, {
      method: 'PATCH',
    });
  },
} as Record<string, (args: { API: any; payload?: any; filter?: any }) => Promise<any>>;
