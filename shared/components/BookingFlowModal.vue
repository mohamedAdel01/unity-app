<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="modelValue" class="booking-backdrop" @click="close">
        <div class="booking-container" @click.stop>
          <!-- Top Bar -->
          <div class="booking-top-bar">
            <button 
              class="top-nav-btn" 
              @click="currentStep === 3 ? (currentStep = 2) : currentStep === 2 ? (currentStep = 1) : close()"
            >
              <i v-if="currentStep === 2 || currentStep === 3" :class="isRtl ? 'pi pi-arrow-right' : 'pi pi-arrow-left'"></i>
              <i v-else class="pi pi-times"></i>
            </button>
            <h3 class="top-title">
              <span v-if="currentStep === 1">{{ isRescheduling ? t('Modify Appointment Slot') : (isExamination ? t('Book Medical Examination') : t('Select Date & Time')) }}</span>
              <span v-else-if="currentStep === 2">{{ isAdmin ? t('Confirm Booking') : t('Payment & Confirmation') }}</span>
              <span v-else-if="currentStep === 3">{{ t('Patient Details & Confirmation') }}</span>
              <span v-else>{{ isRescheduling ? t('Appointment Rescheduled Successfully!') : t('Booking Confirmed Successfully!') }}</span>
            </h3>
            <div class="avatar-wrap">
              <AppExamIcon v-if="isExamination" :size="20" />
              <i v-else class="pi pi-user"></i>
            </div>
          </div>

          <!-- Step Indicator (Hidden on Success step & when modifying existing slot) -->
          <div v-if="currentStep < 4 && !isRescheduling" class="booking-steps-bar">
            <div class="step-pill" :class="{ 'active': currentStep === 1, 'done': currentStep > 1 }">
              <span class="circle"><i v-if="currentStep > 1" class="pi pi-check"></i><span v-else>1</span></span>
              <span class="label">{{ t('Select Date & Time') }}</span>
            </div>
            <div class="step-connector" :class="{ 'active': currentStep > 1 }"></div>
            <div class="step-pill" :class="{ 'active': currentStep === 2, 'done': currentStep > 2 }">
              <span class="circle"><i v-if="currentStep > 2" class="pi pi-check"></i><span v-else>2</span></span>
              <span class="label">{{ t('Payment') }}</span>
            </div>
            <template v-if="needsGuestStep">
              <div class="step-connector" :class="{ 'active': currentStep > 2 }"></div>
              <div class="step-pill" :class="{ 'active': currentStep === 3 }">
                <span class="circle">3</span>
                <span class="label">{{ t('Your Details') }}</span>
              </div>
            </template>
          </div>

          <!-- Scrollable Content -->
          <div class="booking-scroll-content">
            <Transition :name="stepTransitionName" mode="out-in">
            <!-- ========================================== -->
            <!-- STEP 1: SELECT DATE & TIME                 -->
            <!-- ========================================== -->
            <div v-if="currentStep === 1" key="step-1" class="step-view step-1-view">
              <!-- Doctor / Service / Offer Card -->
              <div class="doctor-summary-card" :class="{ 'is-exam-card': isExamination, 'is-offer-card': isOffer }">
                <div v-if="isOffer" class="doc-badge-rating offer-badge">
                  <span><i class="pi pi-tag"></i> {{ t('Special Offer') }}</span>
                </div>
                <div v-else-if="!isExamination && doctor?.rating" class="doc-badge-rating">
                  <span>⭐ {{ doctor.rating }}</span>
                </div>
                <div class="doc-header">
                  <div class="doc-avatar-wrap">
                    <div class="doc-avatar" :class="{ 'exam-avatar': isExamination, 'offer-avatar': isOffer }">
                      <template v-if="isOffer">
                        <img 
                          v-if="service?.image || appointment?.offer?.image" 
                          :src="resolveOfferImageUrl(service?.image || appointment?.offer?.image)" 
                          alt="" 
                        />
                        <div v-else class="offer-icon-circle">
                          <i class="pi pi-tag"></i>
                        </div>
                      </template>
                      <template v-else-if="!isExamination">
                        <img 
                          v-if="cleanDoctorAvatar && !avatarLoadError" 
                          :src="cleanDoctorAvatar" 
                          alt="" 
                          @error="avatarLoadError = true" 
                        />
                        <div v-else class="doc-initial-avatar">
                          <span>{{ doctorInitial }}</span>
                        </div>
                      </template>
                      <template v-else>
                        <div class="exam-icon-circle">
                          <AppExamIcon :size="26" />
                        </div>
                      </template>
                    </div>
                    <span v-if="!isExamination && !isOffer" class="verified-tick"><i class="pi pi-check"></i></span>
                  </div>
                  <div class="doc-info">
                    <h4>{{ bookingItemName }}</h4>
                    <p v-if="bookingItemDescription" class="doc-spec">
                      {{ bookingItemDescription }}
                    </p>
                  </div>
                </div>

                <div class="doc-meta-grid">
                  <div class="meta-item">
                    <div class="meta-icon"><i :class="isExamination ? 'pi pi-clock' : 'pi pi-building'"></i></div>
                    <div class="meta-text">
                      <span class="meta-label">{{ isExamination ? t('Duration') : t('Clinic Type') }}</span>
                      <strong class="meta-val">{{ isExamination ? ((service?.duration || examination?.duration || 15) + ' ' + t('mins')) : doctorClinicType }}</strong>
                    </div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-icon"><i class="pi pi-wallet"></i></div>
                    <div class="meta-text">
                      <span class="meta-label">{{ feeLabel }}</span>
                      <strong class="meta-val">{{ Number(subtotalFee) > 0 ? `${subtotalFee} ${t('EGP')}` : t('Depends on case') }}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Service Kind Selector (Consultation / Follow-up / Session from doctor_fee) -->
              <div v-if="!isExamination && !isOffer && availableServiceKinds.length > 0" class="service-kind-box">
                <div class="box-head">
                  <h5 class="box-title"><i class="pi pi-list-check"></i> {{ t('Select Service Type') }}</h5>
                </div>
                <div class="service-kind-pills">
                  <button
                    v-for="item in availableServiceKinds"
                    :key="item.key"
                    type="button"
                    class="service-kind-pill"
                    :class="{ 'active': selectedServiceKind === item.key }"
                    @click="selectedServiceKind = item.key"
                  >
                    <span class="kind-name">{{ t(item.label) }}</span>
                    <span class="kind-fee">{{ Number(item.fee) > 0 ? `${item.fee} ${t('EGP')}` : t('Depends on case') }}</span>
                  </button>
                </div>
              </div>

              <!-- Date Picker Chips & Full Calendar Mode -->
              <div v-if="activeHolidayBanner && !isHolidayDismissed(activeHolidayBanner.id)" class="holiday-notice-banner">
                <div class="holiday-banner-icon">
                  <i class="pi pi-info-circle"></i>
                </div>
                <div class="holiday-banner-text">
                  <strong>{{ activeHolidayBanner.message }}</strong>
                  <small dir="ltr">{{ activeHolidayBanner.start_date }} → {{ activeHolidayBanner.end_date }}</small>
                </div>
                <button
                  type="button"
                  class="holiday-close-btn"
                  :aria-label="t('Close')"
                  @click="dismissHolidayBanner(activeHolidayBanner.id)"
                >
                  <i class="pi pi-times"></i>
                </button>
              </div>

              <div class="date-selection-box">
                <div class="box-head">
                  <div class="box-head-top">
                    <h5 class="box-title"><i class="pi pi-calendar"></i> {{ t('Select Day') }}</h5>
                    <span v-if="nextDays.length > 0" class="date-current-badge">{{ appointmentDateFormatted }}</span>
                  </div>
                </div>

                <div v-if="daysLoading" class="days-loading">
                  <i class="pi pi-spin pi-spinner"></i> {{ t('Checking available days...') }}
                </div>

                <!-- Horizontal Scrollable Quick Chips -->
                <div v-else-if="nextDays.length > 0" class="days-scroll-row">
                  <button
                    v-for="d in nextDays"
                    :key="d.date"
                    class="day-chip-btn"
                    :class="{ 'active': selectedBookingDate === d.date }"
                    @click="selectDate(d.date)"
                  >
                    <span class="day-lbl">{{ d.label }}</span>
                    <strong class="day-num">{{ d.dayNum }}</strong>
                  </button>
                </div>

                <div v-else class="empty-days-alert">
                  <i class="pi pi-calendar-times"></i>
                  <span>{{ t('No available appointment dates found for this doctor currently.') }}</span>
                </div>
              </div>

              <!-- Time Slots Grid -->
              <div class="slot-selection-box">
                <div class="box-head">
                  <h5 class="box-title"><i class="pi pi-clock"></i> {{ t('Select Time Slot') }}</h5>
                  <span v-if="currentSlot" class="selected-slot-preview">{{ formatSlotTime(currentSlot.start_time) }}</span>
                </div>

                <div v-if="slotsLoading" class="slots-loading">
                  <i class="pi pi-spin pi-spinner"></i> {{ t('Loading...') }}
                </div>

                <div v-else-if="filteredSlots.length > 0" class="slots-chips">
                  <button
                    v-for="slot in filteredSlots"
                    :key="slot.start_time"
                    type="button"
                    class="slot-chip"
                    :class="{ 
                      'active': currentSlot?.start_time === slot.start_time && slot.is_available,
                      'is-booked': !slot.is_available
                    }"
                    :disabled="!slot.is_available"
                    @click="slot.is_available && (currentSlot = slot)"
                  >
                    <i v-if="currentSlot?.start_time === slot.start_time && slot.is_available" class="pi pi-check slot-tick"></i>
                    <span>{{ formatSlotTime(slot.start_time) }}</span>
                  </button>
                </div>

                <div v-else class="empty-slots">
                  <i class="pi pi-calendar-times"></i>
                  <p>{{ t('No slots available for this day. Please select another date.') }}</p>
                </div>
              </div>
            </div>

            <!-- ========================================== -->
            <!-- STEP 2: REVIEW & PAYMENT                   -->
            <!-- ========================================== -->
            <div v-else-if="currentStep === 2" key="step-2" class="step-view step-2-view">
              <!-- Confirmed Appointment Banner -->
              <div class="appointment-review-card">
                <div class="review-head">
                  <div class="rev-doc-avatar" :class="{ 'exam-avatar': isExamination }">
                    <template v-if="!isExamination">
                      <img 
                        v-if="cleanDoctorAvatar && !avatarLoadError" 
                        :src="cleanDoctorAvatar" 
                        alt="" 
                        @error="avatarLoadError = true" 
                      />
                      <div v-else class="doc-initial-avatar">
                        <span>{{ doctorInitial }}</span>
                      </div>
                    </template>
                    <template v-else>
                      <div class="exam-icon-circle">
                        <AppExamIcon :size="26" />
                      </div>
                    </template>
                  </div>
                  <div class="rev-details">
                    <h4>{{ bookingItemName }}</h4>
                    <p class="rev-clinic">
                      <i :class="isExamination ? 'pi pi-clock' : 'pi pi-building'"></i> 
                      {{ isExamination ? ((service?.duration || examination?.duration || 15) + ' ' + t('mins')) : doctorClinicType }}
                    </p>
                    <span class="rev-type-pill">{{ isExamination ? t('Medical Examination') : t('Examination') }}</span>
                  </div>
                </div>

                <div class="rev-divider"></div>

                <div class="rev-schedule-box">
                  <div class="sch-item">
                    <i class="pi pi-calendar"></i>
                    <span>{{ appointmentDateFormatted }}</span>
                  </div>
                  <div class="sch-item">
                    <i class="pi pi-clock"></i>
                    <span>{{ formatSlotTime(currentSlot?.start_time || '10:00:00') }}</span>
                  </div>
                  <button class="change-slot-btn" @click="currentStep = 1">
                    <i class="pi pi-pencil"></i>
                    <span>{{ t('Change Date') }}</span>
                  </button>
                </div>
              </div>

              <!-- Promocode Input Box -->
              <div class="promocode-section">
                <div class="promo-box">
                  <div class="promo-input-wrapper">
                    <i class="pi pi-ticket promo-lead-icon"></i>
                    <input
                      v-model="promoCodeInput"
                      type="text"
                      class="promo-input"
                      :placeholder="t('Enter promo code (e.g. UNITY10)')"
                      :disabled="promoApplied"
                      autocomplete="off"
                      autocorrect="off"
                      data-lpignore="true"
                      @keyup.enter="applyPromo"
                    />
                    <button
                      v-if="!promoApplied"
                      type="button"
                      class="promo-action-btn apply-btn"
                      :disabled="!promoCodeInput.trim() || checkingPromo"
                      @click="applyPromo"
                    >
                      <i v-if="checkingPromo" class="pi pi-spin pi-spinner"></i>
                      <span v-else>{{ t('Apply') }}</span>
                    </button>
                    <button
                      v-else
                      type="button"
                      class="promo-action-btn remove-btn"
                      @click="removePromo"
                    >
                      <i class="pi pi-trash"></i>
                      <span>{{ t('Remove') }}</span>
                    </button>
                  </div>

                  <div v-if="promoApplied" class="promo-msg-line success">
                    <i class="pi pi-check-circle"></i>
                    <span>{{ promoMessage }}</span>
                  </div>
                  <div v-else-if="promoError" class="promo-msg-line error">
                    <i class="pi pi-exclamation-circle"></i>
                    <span>{{ promoError }}</span>
                  </div>
                </div>
              </div>

              <!-- Price Summary Card -->
              <div class="summary-card">
                <div class="card-head">
                  <h5>{{ t('Fee Summary') }}</h5>
                </div>

                <div class="fee-row">
                  <span>{{ feeLabel }}</span>
                  <strong class="fee-val">{{ Number(subtotalFee) > 0 ? `${subtotalFee} ${t('EGP')}` : t('Depends on case') }}</strong>
                </div>

                <!-- Dynamic Promo Discount row (Only shown when promo code is applied) -->
                <div v-if="promoApplied && promoDiscount > 0" class="fee-row promo-discount-row">
                  <span class="discount-label">
                    <i class="pi pi-tag"></i> {{ t('Promo Code Discount') }} ({{ appliedPromoCode }})
                  </span>
                  <strong class="discount-val">-{{ promoDiscount }} {{ t('EGP') }}</strong>
                </div>

                <div class="fee-divider"></div>

                <div class="total-row">
                  <div class="total-info">
                    <span class="total-label">{{ t('Total Payable Amount') }}</span>
                  </div>
                  <div class="total-price">
                    <span class="currency">{{ t('EGP') }}</span>
                    <span class="number">{{ totalFee }}</span>
                  </div>
                </div>
              </div>

              <!-- Payment Method Section (Paymob Integration) -->
              <div class="payment-method-section">
                <div class="section-head">
                  <h5>{{ t('Payment Method') }}</h5>
                  <span class="secure-tag"><i class="pi pi-shield"></i> {{ t('Paymob Gateway Integration') }}</span>
                </div>

                <div class="payment-options">
                  <!-- Paymob Online Payment (Cards & Digital Wallets) - Temporarily Disabled -->
                  <div 
                    v-if="!isAdmin"
                    class="pay-opt is-disabled" 
                    :title="t('Online payment is temporarily disabled')"
                  >
                    <div class="opt-radio">
                      <span class="circle-empty"></span>
                    </div>
                    <div class="opt-info">
                      <div class="opt-brand-title">
                        <strong>{{ t('Paymob Electronic Payment') }}</strong>
                        <span class="paymob-pill-tag">{{ t('Online payment is temporarily disabled') }}</span>
                      </div>
                      <small>{{ t('Temporarily unavailable - Please choose Pay on Arrival') }}</small>
                    </div>
                    <div class="opt-brand">
                      <i class="pi pi-credit-card"></i>
                    </div>
                  </div>

                  <!-- Cash upon arrival -->
                  <div 
                    class="pay-opt" 
                    :class="{ 'selected': selectedMethod === 'cash' }"
                    @click="selectedMethod = 'cash'"
                  >
                    <div class="opt-radio">
                      <span class="circle-check" v-if="selectedMethod === 'cash'"><i class="pi pi-check"></i></span>
                      <span class="circle-empty" v-else></span>
                    </div>
                    <div class="opt-info">
                      <strong>{{ t('Pay on Arrival') }}</strong>
                      <small>{{ t('Pay cash or card at clinic reception counter') }}</small>
                    </div>
                    <div class="opt-brand">
                      <i class="pi pi-building"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ========================================== -->
            <!-- STEP 3: GUEST PATIENT DETAILS              -->
            <!-- ========================================== -->
            <div v-else-if="currentStep === 3" key="step-3" class="step-view step-3-guest-view">
              <div class="guest-details-card">
                <div class="guest-card-head">
                  <div class="guest-icon-pill">
                    <i class="pi pi-bolt"></i>
                  </div>
                  <div>
                    <h4>{{ t('Quick Booking') }}</h4>
                    <p>{{ t('Enter your details to complete the booking') }}</p>
                  </div>
                </div>

                <div class="guest-form-fields">
                  <div class="guest-field-group">
                    <label class="guest-field-label">{{ t('Full Name') }}</label>
                    <div class="guest-input-shell">
                      <i class="pi pi-user field-icon"></i>
                      <input
                        v-model="guestForm.name"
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

                  <div class="guest-field-group">
                    <label class="guest-field-label">{{ t('Phone Number') }}</label>
                    <AppPhoneInput
                      v-model="guestForm.phone"
                      :required="true"
                      @valid="(val) => (isGuestPhoneValid = val)"
                    />
                  </div>

                  <div class="guest-field-group">
                    <label class="guest-field-label">{{ t('Password (Optional)') }}</label>
                    <div class="guest-input-shell">
                      <i class="pi pi-lock field-icon"></i>
                      <input
                        v-model="guestForm.password"
                        :type="showGuestPassword ? 'text' : 'password'"
                        placeholder="••••••••"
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
                        :aria-label="showGuestPassword ? t('Hide') : t('Show')"
                        @click="showGuestPassword = !showGuestPassword"
                      >
                        <i :class="showGuestPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
                      </button>
                    </div>
                    <small class="guest-password-hint">
                      <i class="pi pi-shield"></i>
                      <span>{{ t('To track your bookings later, enter a password to protect your data (optional)') }}</span>
                    </small>
                  </div>
                </div>

                <div class="guest-login-switch">
                  <button type="button" class="guest-login-link" @click="openExistingUserLogin">
                    <i class="pi pi-sign-in"></i>
                    <span>{{ t('Already have an account? Sign In') }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- ========================================== -->
            <!-- STEP 4: BOOKING CONFIRMED (SUCCESS)        -->
            <!-- ========================================== -->
            <div v-else key="step-4" class="step-view step-3-view">
              <div class="success-screen">
                <div class="success-ring-wrap">
                  <div class="success-ring">
                    <i class="pi pi-check"></i>
                  </div>
                </div>
                <h3>{{ t('Booking Confirmed Successfully!') }}</h3>
                <p class="success-sub">{{ t('Your appointment has been registered and confirmed.') }}</p>

                <!-- Ticket Card -->
                <div class="ticket-card">
                  <div class="ticket-head">
                    <span class="ref-label">{{ t('Booking Reference') }}</span>
                    <strong class="ref-code">#{{ confirmedAppointment?.id?.slice(-8).toUpperCase() || 'UNITY-APT' }}</strong>
                  </div>

                  <div class="ticket-dashed-line"></div>

                  <div class="ticket-body">
                    <div class="ticket-row">
                      <span class="lbl">
                        <i v-if="isOffer" class="pi pi-tag"></i>
                        <AppExamIcon v-else-if="isExamination" :size="14" />
                        <i v-else class="pi pi-user"></i> 
                        {{ isOffer ? t('Special Offer') : (isExamination ? t('Examination / Service') : t('Doctor')) }}
                      </span>
                      <strong class="val">{{ bookingItemName }}</strong>
                    </div>

                    <div class="ticket-row">
                      <span class="lbl"><i :class="isExamination ? 'pi pi-clock' : 'pi pi-building'"></i> {{ isExamination ? t('Duration') : t('Clinic Type') }}</span>
                      <strong class="val">{{ isExamination ? ((service?.duration || examination?.duration || 15) + ' ' + t('mins')) : doctorClinicType }}</strong>
                    </div>

                    <div class="ticket-row">
                      <span class="lbl"><i class="pi pi-calendar"></i> {{ t('Selected Slot') }}</span>
                      <strong class="val">{{ appointmentDateFormatted }} • {{ formatSlotTime(currentSlot?.start_time) }}</strong>
                    </div>

                    <div class="ticket-row">
                      <span class="lbl"><i class="pi pi-tag"></i> {{ t('Appointment Type') }}</span>
                      <strong class="val type-highlight">{{ confirmationTypeLabel }}</strong>
                    </div>

                    <div class="ticket-row">
                      <span class="lbl"><i class="pi pi-wallet"></i> {{ t('Payment') }}</span>
                      <strong class="val">{{ selectedMethod === 'cash' ? t('Pay on Arrival') : t('Paid Online via Paymob') }} ({{ totalFee }} {{ t('EGP') }})</strong>
                    </div>
                  </div>
                </div>

                <div class="success-actions">
                  <button class="btn-primary-action" @click="goToAppointments">
                    <i class="pi pi-calendar"></i>
                    <span>{{ t('View My Appointments') }}</span>
                  </button>
                  <button class="btn-secondary-action" @click="goToHome">
                    <span>{{ t('Done') }}</span>
                  </button>
                </div>
              </div>
            </div>
            </Transition>
          </div>

          <!-- Bottom Sticky Action Bar (Step 1, 2 & 3) -->
          <div v-if="currentStep < 4" class="booking-bottom-action">
            <!-- Step 1 Button: Continue to Payment OR Confirm Slot Change when rescheduling -->
            <button 
              v-if="currentStep === 1"
              class="confirm-pay-btn" 
              :disabled="!currentSlot || submitting"
              @click="isRescheduling ? submitBooking() : goToStep2()"
            >
              <i v-if="submitting" class="pi pi-spin pi-spinner"></i>
              <template v-else>
                <span>{{ isRescheduling ? t('Confirm Slot Change') : t('Continue to Payment') }}</span>
                <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
              </template>
            </button>

            <!-- Step 2 Button: Next (Guest Details) OR Confirm & Pay (Authenticated) -->
            <button 
              v-else-if="currentStep === 2"
              class="confirm-pay-btn" 
              :disabled="submitting"
              @click="needsGuestStep ? (currentStep = 3) : submitBooking()"
            >
              <i v-if="submitting" class="pi pi-spin pi-spinner"></i>
              <span v-else-if="needsGuestStep">{{ t('Continue') }}</span>
              <span v-else>{{ isAdmin || selectedMethod === 'cash' ? t('Confirm Booking') : t('Pay with Paymob') }} ({{ totalFee }} {{ t('EGP') }})</span>
              <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
            </button>

            <!-- Step 3 Button: Submit Guest Details & Confirm Booking -->
            <button 
              v-else-if="currentStep === 3"
              class="confirm-pay-btn" 
              :disabled="submitting || guestSubmitting || !isGuestValid"
              @click="submitGuestAndBook"
            >
              <i v-if="submitting || guestSubmitting" class="pi pi-spin pi-spinner"></i>
              <span v-else>{{ isAdmin || selectedMethod === 'cash' ? t('Confirm Booking') : t('Pay with Paymob') }} ({{ totalFee }} {{ t('EGP') }})</span>
              <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Paymob In-App Checkout Overlay / Dialog -->
    <div v-if="showPaymobModal" class="paymob-checkout-overlay" @click="closePaymobModal">
      <div class="paymob-checkout-card" @click.stop>
        <div class="paymob-header">
          <div class="header-brand">
            <i class="pi pi-shield"></i>
            <span>{{ t('Paymob Secure Checkout') }}</span>
          </div>
          <button class="paymob-close-btn" @click="closePaymobModal">
            <i class="pi pi-times"></i>
          </button>
        </div>

        <!-- Paymob Session Bar / Quick Test Simulator -->
        <div class="paymob-sandbox-bar">
          <div class="sandbox-info">
            <span class="sandbox-dot"></span>
            <span>{{ t('Paymob Gateway Session') }} ({{ totalFee }} {{ t('EGP') }})</span>
          </div>
          <button class="simulate-success-btn" :disabled="completingPaymob" @click="completePaymobPayment">
            <i v-if="completingPaymob" class="pi pi-spin pi-spinner"></i>
            <span v-else>{{ t('Confirm Payment (Success)') }}</span>
          </button>
        </div>

        <div class="paymob-iframe-container">
          <iframe
            v-if="paymobIframeUrl"
            :src="paymobIframeUrl"
            class="paymob-iframe"
            frameborder="0"
          ></iframe>
          <div v-else class="paymob-loading">
            <i class="pi pi-spin pi-spinner"></i>
            <p>{{ t('Connecting to Paymob Gateway...') }}</p>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useI18n } from '@shared/composables/useI18n';
import { useAppToast } from '@shared/composables/useAppToast';
import { useStepTransition } from '@shared/composables/useStepTransition';
import { useGlobalStore } from '@shared/stores/global';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';
import AppBookingCalendar from './common/AppBookingCalendar.vue';
import AppExamIcon from './common/AppExamIcon.vue';
import AppPhoneInput from './common/AppPhoneInput.vue';

const props = defineProps<{
  modelValue: boolean;
  doctor?: any;
  examination?: any;
  service?: any;
  appointment?: any;
  selectedDate?: string;
  selectedSlot?: any;
  initialType?: 'consultation';
  consultationType?: 'clinic' | 'online' | 'home';
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'booking-completed', appointment: any): void;
}>();

const api = useUnityApi();
const route = useRoute();
const router = useRouter();
const globalStore = useGlobalStore();

const { t, isRtl, resolveI18n } = useI18n();

const toast = useAppToast();

// 2. Data (refs, reactive state)
const authStore = useAuthStore();
const currentStep = ref<1 | 2 | 3 | 4>(1);
const { stepTransitionName } = useStepTransition(currentStep);
const avatarLoadError = ref(false);
const guestForm = ref({
  name: '',
  phone: '',
  password: '',
});
const isGuestPhoneValid = ref(false);
const showGuestPassword = ref(false);
const guestSubmitting = ref(false);

const needsGuestStep = computed(() => {
  if (!authStore.initialized) authStore.initAuth();
  return !authStore.isAuthenticated && !isRescheduling.value;
});

const isGuestValid = computed(() => {
  const pwd = guestForm.value.password.trim();
  const pwdValid = !pwd || pwd.length >= 6;
  return guestForm.value.name.trim().length >= 2 && isGuestPhoneValid.value && pwdValid;
});

const selectedBookingDate = ref<string>(props.selectedDate || new Date().toISOString().split('T')[0]);

const currentSlot = ref<any>(props.selectedSlot || null);

const selectedType = ref<'consultation'>('consultation');

const canBookFollowUp = ref(false);

const checkingEligibility = ref(false);

const selectedMethod = ref<'paymob' | 'cash'>('cash');
const selectedConsultationMode = ref<'clinic' | 'online'>('clinic');
const selectedServiceKind = ref<'consultation' | 'follow_up' | 'session'>('consultation');

const confirmedAppointment = ref<any>(null);

const availableSlots = ref<any[]>([]);

const slotsLoading = ref(false);

const availableDaysList = ref<Array<{ date: string; label: string; dayNum: string; count?: number }>>([]);

const daysLoading = ref(false);

const dateViewMode = ref<'chips' | 'calendar'>('chips');

// Promocode State
const promoCodeInput = ref('');
const appliedPromoCode = ref('');
const promoDiscount = ref(0);
const promoApplied = ref(false);
const checkingPromo = ref(false);
const promoMessage = ref('');
const promoError = ref('');

// Paymob In-App Checkout State
const showPaymobModal = ref(false);
const paymobIframeUrl = ref('');
const activePaymentAppointment = ref<any>(null);
const activePaymentInvoice = ref<any>(null);
const completingPaymob = ref(false);
const MIN_ADVANCE_MINUTES = 120;
const liveNow = ref(new Date());
let liveClockTimer: ReturnType<typeof setInterval> | null = null;
const activeHolidays = ref<any[]>([]);
const DISMISSED_HOLIDAYS_KEY = 'unity_dismissed_holidays';
const loadDismissedHolidays = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DISMISSED_HOLIDAYS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
const dismissedHolidayIds = ref<string[]>(loadDismissedHolidays());
const isHolidayDismissed = (id: string) => dismissedHolidayIds.value.includes(id);
const dismissHolidayBanner = (id: string) => {
  if (!id || dismissedHolidayIds.value.includes(id)) return;
  const next = [...dismissedHolidayIds.value, id];
  dismissedHolidayIds.value = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DISMISSED_HOLIDAYS_KEY, JSON.stringify(next));
    } catch {}
  }
};

const detailedDoctor = ref<any>(null);

// 3. Computed (computed properties)
const submitting = computed(() => {
  return globalStore.loading.includes('BOOK_APPOINTMENT') || globalStore.loading.includes('RESCHEDULE_APPOINTMENT');
});

const resolveOfferImageUrl = (url?: string) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) return trimmed;
  const config = useRuntimeConfig();
  const baseUrl = (config.public?.apiUrl || 'http://localhost:4000').replace(/\/+$/, '');
  if (trimmed.includes('localhost:4000')) {
    const path = trimmed.split('localhost:4000')[1];
    return `${baseUrl}${path}`;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${baseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const cleanDoctorAvatar = computed(() => {
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  const av = doc?.avatar || doc?.user?.avatar;
  if (!av || typeof av !== 'string') return '';
  const trimmed = av.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/uploads/') || trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  return '';
});

const doctorInitial = computed(() => {
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  const name = doc?.name || doc?.user?.name || '';
  if (!name) return 'D';
  return name.trim().charAt(0).toUpperCase();
});

const isAdmin = computed(() => {
  return route.path.startsWith('/admin') || api.currentUser.value?.role === 'admin' || api.user.value?.role === 'admin';
});

const isOffer = computed(() => {
  return Boolean(props.service?.is_offer || props.appointment?.offer || props.appointment?.offer_id);
});

const isExamination = computed(() => {
  if (isOffer.value) return false;
  return props.initialType === 'examination' || Boolean(props.service || props.examination);
});

const isRescheduling = computed(() => {
  return Boolean(props.appointment?.id);
});

const nextDays = computed(() => {
  return availableDaysList.value;
});

const activeHolidayBanner = computed(() => {
  if (!Array.isArray(activeHolidays.value) || activeHolidays.value.length === 0) return null;
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  const docId = doc?.id || props.doctor?.id;
  const clinicId = doc?.clinic_id || doc?.clinic?.id;
  const checkDate = selectedBookingDate.value || toLocalYMD(liveNow.value);

  const matchByScope = (scopeName: string) =>
    activeHolidays.value.find((h: any) => {
      if (h.scope !== scopeName) return false;
      if (scopeName === 'clinic' && h.clinic_id !== clinicId) return false;
      if (scopeName === 'doctor' && h.doctor_id !== docId) return false;
      return checkDate >= h.start_date && checkDate <= h.end_date;
    }) ||
    activeHolidays.value.find((h: any) => {
      if (h.scope !== scopeName) return false;
      if (scopeName === 'clinic' && h.clinic_id !== clinicId) return false;
      if (scopeName === 'doctor' && h.doctor_id !== docId) return false;
      const todayStr = toLocalYMD(liveNow.value);
      return todayStr >= h.start_date && todayStr <= h.end_date;
    });

  const matched = matchByScope('hospital') || (clinicId ? matchByScope('clinic') : null) || (docId ? matchByScope('doctor') : null);
  if (!matched) return null;

  return {
    id: String(matched.id || `${matched.start_date}_${matched.end_date}_${matched.message_ar || matched.message_en || ''}`),
    scope: matched.scope,
    message: isRtl.value ? (matched.message_ar || matched.message_en) : (matched.message_en || matched.message_ar),
    start_date: matched.start_date,
    end_date: matched.end_date,
  };
});

const filteredSlots = computed(() => {
  const dateStr = selectedBookingDate.value || props.selectedDate || toLocalYMD(liveNow.value);
  return availableSlots.value.map((slot: any) => {
    const tooSoon = isSlotTooSoon(dateStr, slot.start_time, liveNow.value);
    return {
      ...slot,
      is_available: Boolean(slot.is_available) && !tooSoon,
    };
  });
});

const onlyAvailableDates = computed(() => {
  return availableDaysList.value.map((d) => d.date);
});

const appointmentDateFormatted = computed(() => {
  const dateStr = selectedBookingDate.value || props.selectedDate;
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
});

const hasOnlineConsultation = computed(() => {
  if (props.consultationType === 'online' || selectedConsultationMode.value === 'online') return true;
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  const f = doc?.doctor_fee || doc?.doctor?.doctor_fee;
  if (f) {
    return Boolean(f.online_consultation_status || f.online_follow_up_status || f.online_session_status);
  }
  return Boolean(doc?.online_consultation_status || doc?.doctor?.online_consultation_status);
});

const activeModePrefix = computed(() => {
  if (props.consultationType === 'home') return 'home';
  if (selectedConsultationMode.value === 'online' || props.consultationType === 'online') return 'online';
  return 'clinic';
});

const availableServiceKinds = computed(() => {
  if (isExamination.value || isOffer.value) return [];
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  const mode = activeModePrefix.value;
  const f = doc?.doctor_fee || doc?.doctor?.doctor_fee;

  if (!f) {
    const legacyFee =
      mode === 'home'
        ? (doc?.home_consultation_fee ?? doc?.consultation_fee ?? 0)
        : mode === 'online'
          ? (doc?.online_consultation_fee ?? doc?.consultation_fee ?? 0)
          : (doc?.consultation_fee ?? 0);
    return [{ key: 'consultation' as const, label: 'Consultation', fee: Number(legacyFee) || 0 }];
  }

  const kinds: Array<{ key: 'consultation' | 'follow_up' | 'session'; label: string; fee: number }> = [
    { key: 'consultation', label: 'Consultation', fee: Number(f[`${mode}_consultation_fee`] ?? 0) },
    { key: 'follow_up', label: 'Follow-up', fee: Number(f[`${mode}_follow_up_fee`] ?? 0) },
    { key: 'session', label: 'Session', fee: Number(f[`${mode}_session_fee`] ?? 0) },
  ];

  const enabled = kinds.filter((k) => Boolean(f[`${mode}_${k.key}_status`]));
  return enabled.length > 0 ? enabled : [kinds[0]];
});

const confirmationTypeLabel = computed(() => {
  if (isOffer.value) return t('Special Offer');
  if (isExamination.value) return t('Medical Exam');

  const modeLabel =
    activeModePrefix.value === 'online'
      ? t('Online Mode')
      : activeModePrefix.value === 'home'
        ? t('Home Mode')
        : t('Clinic Mode');
  const kindLabel =
    selectedServiceKind.value === 'follow_up'
      ? t('Follow-up')
      : selectedServiceKind.value === 'session'
        ? t('Session')
        : t('Consultation');
  return `${modeLabel} • ${kindLabel}`;
});

const feeLabel = computed(() => {
  if (isOffer.value) return t('Special Offer Price');
  if (isExamination.value || props.service?.price) return t('Medical Examination Fee');
  const activeKind = availableServiceKinds.value.find((k) => k.key === selectedServiceKind.value);
  if (activeKind) return t(activeKind.label);
  if (props.consultationType === 'home') return t('Home Visit Fee');
  if (selectedConsultationMode.value === 'online') return t('Google Meet Consultation');
  return t('Consultation Fee');
});

const subtotalFee = computed(() => {
  if (props.service?.price !== undefined && props.service?.price !== null && props.service?.price !== '') {
    return Number(props.service.price);
  }
  if (props.examination?.price !== undefined && props.examination?.price !== null && props.examination?.price !== '') {
    return Number(props.examination.price);
  }
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  const apt = props.appointment;
  if (doc) {
    const f = doc.doctor_fee || doc.doctor?.doctor_fee;
    const mode = activeModePrefix.value;
    if (f) {
      const feeVal = f[`${mode}_${selectedServiceKind.value}_fee`];
      if (feeVal !== undefined && feeVal !== null && !isNaN(Number(feeVal))) {
        return Number(feeVal);
      }
    }
    if (props.consultationType === 'home') {
      const homeFee = doc.home_consultation_fee ?? doc.doctor?.home_consultation_fee;
      if (homeFee !== undefined && homeFee !== null && !isNaN(Number(homeFee))) {
        return Number(homeFee);
      }
    }
    if (selectedConsultationMode.value === 'online') {
      const onlineFee = doc.online_consultation_fee ?? doc.doctor?.online_consultation_fee;
      if (onlineFee !== undefined && onlineFee !== null && !isNaN(Number(onlineFee))) {
        return Number(onlineFee);
      }
    }
    const fee = doc.consultation_fee ?? doc.doctor?.consultation_fee ?? apt?.doctor?.doctor?.consultation_fee;
    if (fee !== undefined && fee !== null && !isNaN(Number(fee))) {
      return Number(fee);
    }
  }
  if (apt?.invoice?.amount !== undefined && apt?.invoice?.amount !== null) return Number(apt.invoice.amount);
  return 0;
});

const totalFee = computed(() => {
  const tot = subtotalFee.value - promoDiscount.value;
  return tot > 0 ? tot : 0;
});

const doctorClinicType = computed(() => {
  if (isExamination.value) {
    return t('Medical Examinations & Labs');
  }
  const doc = detailedDoctor.value || props.doctor || props.appointment?.doctor;
  return isRtl.value ? doc?.clinic?.name_ar : doc?.clinic?.name_en;
});

const bookingItemName = computed(() => {
  if (isOffer.value) {
    const o = props.service || props.appointment?.offer;
    if (!o) return '';
    if (isRtl.value) {
      const ar = o.title_ar || o.name_ar || (o.title && t(o.title) !== o.title ? t(o.title) : '') || (o.name && t(o.name) !== o.name ? t(o.name) : '') || o.title || o.name;
      return ar || o.title_en || o.name_en || '';
    }
    return o.title_en || o.name_en || o.title || o.name || o.title_ar || o.name_ar || '';
  }
  if (isExamination.value) {
    const e = props.service || props.examination || props.appointment?.examination;
    if (!e) return '';
    if (isRtl.value) {
      const ar = e.name_ar || (e.name && t(e.name) !== e.name ? t(e.name) : '') || e.name || e.name_en;
      return ar || '';
    }
    return e.name_en || e.name || e.name_ar || '';
  }
  const d = detailedDoctor.value || props.doctor || props.service || props.appointment?.doctor;
  if (!d) return '';
  if (isRtl.value) {
    return d.name_ar || d.name || d.user?.name || d.name_en || '';
  }
  return d.name_en || d.name || d.user?.name || d.name_ar || '';
});

const bookingItemDescription = computed(() => {
  if (isOffer.value) {
    const o = props.service || props.appointment?.offer;
    if (!o) return '';
    if (isRtl.value) {
      const ar = o.description_ar || o.desc_ar || (o.description && t(o.description) !== o.description ? t(o.description) : '') || o.description || o.description_en;
      return ar || '';
    }
    return o.description_en || o.desc_en || o.description || o.description_ar || '';
  }
  if (isExamination.value) {
    const e = props.service || props.examination || props.appointment?.examination;
    if (!e) return '';
    if (isRtl.value) {
      const ar = e.description_ar || e.desc_ar || (e.description && t(e.description) !== e.description ? t(e.description) : '') || e.description || e.description_en;
      return ar || '';
    }
    return e.description_en || e.desc_en || e.description || e.description_ar || '';
  }
  const c = props.doctor?.clinic || detailedDoctor.value?.clinic || props.appointment?.doctor?.clinic;
  if (c) {
    if (isRtl.value) {
      return c.name_ar || c.name || c.name_en || '';
    }
    return c.name_en || c.name || c.name_ar || '';
  }
  return '';
});

// 4. Methods (functions, handlers)
const translatePromoError = (rawMsg: string): string => {
  const minMatch = rawMsg.match(/Minimum order amount to apply this code is\s*([\d.]+)\s*EGP/i);
  if (minMatch) {
    return `${t('Minimum order amount to apply this code is')} ${minMatch[1]} ${t('EGP')}`;
  }
  return t(rawMsg);
};

const applyPromo = async () => {
  if (!promoCodeInput.value.trim()) return;
  try {
    checkingPromo.value = true;
    promoError.value = '';
    const res = await api.apiRequest({
      service: 'VERIFY_PROMOCODE',
      payload: {
        code: promoCodeInput.value.trim(),
        amount: subtotalFee.value,
      },
    });

    if (res?.status && res?.data) {
      appliedPromoCode.value = res.data.code;
      promoDiscount.value = Number(res.data.discount) || 0;
      promoApplied.value = true;
      promoMessage.value = t(res.data.message || 'Promo code applied successfully');
      toast.success(promoMessage.value);
    } else {
      const msg = res?.message || 'Invalid or expired promo code';
      promoError.value = translatePromoError(msg);
      toast.error(promoError.value);
    }
  } catch (err: any) {
    const msg = err?.data?.message || err?.message || 'Invalid or expired promo code';
    promoError.value = translatePromoError(msg);
    toast.error(promoError.value);
  } finally {
    checkingPromo.value = false;
  }
};

const removePromo = () => {
  promoCodeInput.value = '';
  appliedPromoCode.value = '';
  promoDiscount.value = 0;
  promoApplied.value = false;
  promoMessage.value = '';
  promoError.value = '';
};

const toMinutes = (timeStr?: string): number => {
  if (!timeStr) return -1;
  const str = String(timeStr).trim().toUpperCase();
  const isPM = str.includes('PM');
  const isAM = str.includes('AM');
  const clean = str.replace(/[^0-9:]/g, '');
  const parts = clean.split(':');
  if (parts.length < 2) return -1;
  let h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  if (isPM && h < 12) h += 12;
  if (isAM && h === 12) h = 0;
  return h * 60 + m;
};

const to24Hour = (timeStr?: string) => {
  if (!timeStr) return '10:00:00';
  const mins = toMinutes(timeStr);
  if (mins < 0) return '10:00:00';
  const h = Math.floor(mins / 60).toString().padStart(2, '0');
  const m = (mins % 60).toString().padStart(2, '0');
  return `${h}:${m}:00`;
};

const formatSlotTime = (timeStr?: string) => {
  if (!timeStr) return '';
  const trimmed = String(timeStr).trim();
  if (/am|pm/i.test(trimmed)) return trimmed;

  const parts = trimmed.split(':');
  if (parts.length < 2) return trimmed;

  let h = parseInt(parts[0], 10);
  const m = parts[1].slice(0, 2);
  if (isNaN(h)) return trimmed;

  const isPm = h >= 12;
  h = h % 12;
  if (h === 0) h = 12;
  const hPadded = h.toString().padStart(2, '0');
  const period = isPm ? 'PM' : 'AM';
  return `${hPadded}:${m} ${period}`;
};

const toLocalYMD = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const isSlotTooSoon = (dateStr: string, startTime?: string, nowDate: Date = liveNow.value): boolean => {
  if (!dateStr || !startTime) return false;
  const cleanDate = String(dateStr).split('T')[0];
  const todayStr = toLocalYMD(nowDate);
  if (cleanDate < todayStr) return true;
  if (cleanDate > todayStr) return false;
  const slotMins = toMinutes(startTime);
  if (slotMins < 0) return false;
  const nowMins = nowDate.getHours() * 60 + nowDate.getMinutes();
  return slotMins < nowMins + MIN_ADVANCE_MINUTES;
};

const selectDate = (dateStr: string) => {
  selectedBookingDate.value = dateStr;
  currentSlot.value = null;
  DOCTOR_SLOTS();
};

const goToStep2 = () => {
  if (!currentSlot.value) {
    toast.error(t('Please select a time slot to continue'));
    return;
  }
  liveNow.value = new Date();
  const dateStr = selectedBookingDate.value || props.selectedDate || toLocalYMD(liveNow.value);
  if (isSlotTooSoon(dateStr, currentSlot.value.start_time, liveNow.value)) {
    toast.error(t('Appointments must be booked at least 2 hours in advance'));
    currentSlot.value = filteredSlots.value.find((s: any) => s.is_available) || null;
    return;
  }
  currentStep.value = 2;
};

const CLIENT_ACTIVE_HOLIDAYS = async () => {
  try {
    const res = await api.apiRequest({ service: 'CLIENT_ACTIVE_HOLIDAYS' });
    if (res?.status && Array.isArray(res.data)) {
      activeHolidays.value = res.data;
    }
  } catch (e) {}
};

const DOCTOR_AVAILABLE_DAYS = async () => {
  if (isExamination.value || isOffer.value) {
    const examId = props.service?.id || props.examination?.id;
    if (examId) {
      try {
        daysLoading.value = true;
        const res = await api.apiRequest({
          service: 'EXAMINATION_AVAILABLE_DAYS',
          filter: { id: examId, days: 30 },
        });

        if (res?.status && Array.isArray(res.data) && res.data.length > 0) {
          const todayStr = new Date().toISOString().split('T')[0];
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          const tomorrowStr = tomorrow.toISOString().split('T')[0];

          availableDaysList.value = res.data.map((item: any) => {
            const d = new Date(item.date);
            let label = '';
            if (item.date === todayStr) label = t('Today');
            else if (item.date === tomorrowStr) label = t('Tomorrow');
            else label = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'short' });

            const dayNum = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
            return {
              date: item.date,
              label,
              dayNum,
              count: item.available_slots_count,
            };
          });

          const initialDate = props.selectedDate || (props.appointment?.date ? new Date(props.appointment.date).toISOString().split('T')[0] : '');
          if (initialDate && availableDaysList.value.some(d => d.date === initialDate)) {
            selectedBookingDate.value = initialDate;
          } else if (!availableDaysList.value.some(d => d.date === selectedBookingDate.value) && availableDaysList.value.length > 0) {
            selectedBookingDate.value = availableDaysList.value[0].date;
          }
          await DOCTOR_SLOTS();
          return;
        }
      } catch (err) {
        // Fallback below
      } finally {
        daysLoading.value = false;
      }
    }

    // Fallback: generate 7 working days
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      let label = '';
      if (i === 0) label = t('Today');
      else if (i === 1) label = t('Tomorrow');
      else label = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'short' });
      const dayNum = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
      days.push({ date: dateStr, label, dayNum });
    }
    availableDaysList.value = days;
    if (days.length > 0 && !days.some(d => d.date === selectedBookingDate.value)) {
      selectedBookingDate.value = days[0].date;
    }
    await DOCTOR_SLOTS();
    return;
  }

  if (!props.doctor?.id) {
    // For service / examination without specific doctor, generate 7 working days
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      let label = '';
      if (i === 0) label = t('Today');
      else if (i === 1) label = t('Tomorrow');
      else label = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'short' });
      const dayNum = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
      days.push({ date: dateStr, label, dayNum });
    }
    availableDaysList.value = days;
    if (days.length > 0 && !days.some(d => d.date === selectedBookingDate.value)) {
      selectedBookingDate.value = days[0].date;
    }
    await DOCTOR_SLOTS();
    return;
  }

  try {
    daysLoading.value = true;
    const activeType = props.consultationType === 'home' ? 'home' : selectedConsultationMode.value;
    const res = await api.apiRequest({
      service: 'DOCTOR_AVAILABLE_DAYS',
      filter: { id: props.doctor.id, days: 30, type: activeType },
    });

    if (res?.status && Array.isArray(res.data) && res.data.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      availableDaysList.value = res.data.map((item: any) => {
        const d = new Date(item.date);
        let label = '';
        if (item.date === todayStr) label = t('Today');
        else if (item.date === tomorrowStr) label = t('Tomorrow');
        else label = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'short' });

        const dayNum = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
        return {
          date: item.date,
          label,
          dayNum,
          count: item.available_slots_count,
        };
      });

      // Automatically select preselected/appointment date if present, otherwise first available
      const initialDate = props.selectedDate || (props.appointment?.date ? new Date(props.appointment.date).toISOString().split('T')[0] : '');
      if (initialDate && availableDaysList.value.some(d => d.date === initialDate)) {
        selectedBookingDate.value = initialDate;
      } else if (!availableDaysList.value.some(d => d.date === selectedBookingDate.value) && availableDaysList.value.length > 0) {
        selectedBookingDate.value = availableDaysList.value[0].date;
      }
    } else {
      availableDaysList.value = [];
    }
  } catch (err) {
    // Graceful fallback
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      let label = i === 0 ? t('Today') : (i === 1 ? t('Tomorrow') : d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { weekday: 'short' }));
      const dayNum = d.toLocaleDateString(isRtl.value ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
      days.push({ date: dateStr, label, dayNum });
    }
    availableDaysList.value = days;
  } finally {
    daysLoading.value = false;
    await DOCTOR_SLOTS();
  }
};

const DOCTOR_SLOTS = async () => {
  if (isExamination.value || isOffer.value) {
    const examId = props.service?.id || props.examination?.id;
    if (examId) {
      try {
        slotsLoading.value = true;
        const dateStr = selectedBookingDate.value || props.selectedDate || new Date().toISOString().split('T')[0];
        const res = await api.apiRequest({
          service: 'EXAMINATION_SLOTS',
          filter: { id: examId, date: dateStr, no_cache: 1 },
        });
        if (res?.status && Array.isArray(res.data?.slots)) {
          availableSlots.value = res.data.slots;
          const firstAvailable = availableSlots.value.find(
            (s: any) => s.is_available && !isSlotTooSoon(dateStr, s.start_time, liveNow.value)
          );

          const targetTime = props.selectedSlot?.start_time || props.appointment?.start_time || currentSlot.value?.start_time;
          if (targetTime) {
            const targetMins = toMinutes(targetTime);
            const matched = availableSlots.value.find((s: any) => toMinutes(s.start_time) === targetMins);
            if (matched && matched.is_available && !isSlotTooSoon(dateStr, matched.start_time, liveNow.value)) {
              currentSlot.value = matched;
            } else if (props.appointment?.start_time) {
              const currentBookedSlot = {
                start_time: props.appointment.start_time,
                end_time: props.appointment.end_time || '',
                is_available: true,
              };
              availableSlots.value.unshift(currentBookedSlot);
              availableSlots.value.sort((a, b) => toMinutes(a.start_time) - toMinutes(b.start_time));
              currentSlot.value = currentBookedSlot;
            } else if (firstAvailable) {
              currentSlot.value = firstAvailable;
            } else {
              currentSlot.value = null;
            }
          } else if (firstAvailable) {
            currentSlot.value = firstAvailable;
          } else {
            currentSlot.value = null;
          }
          return;
        }
      } catch (err) {
        // Fallback below
      } finally {
        slotsLoading.value = false;
      }
    }

    availableSlots.value = [
      { start_time: '10:00 AM', end_time: '10:30 AM', is_available: true },
      { start_time: '10:30 AM', end_time: '11:00 AM', is_available: true },
      { start_time: '11:00 AM', end_time: '11:30 AM', is_available: true },
      { start_time: '05:30 PM', end_time: '06:00 PM', is_available: true },
      { start_time: '06:00 PM', end_time: '06:30 PM', is_available: true },
    ];
    if (!currentSlot.value) {
      currentSlot.value = availableSlots.value[0];
    }
    return;
  }

  const docId = props.doctor?.id || props.appointment?.doctor?.id || props.appointment?.doctor_id;
  if (!docId) {
    availableSlots.value = [
      { start_time: '10:00 AM', end_time: '10:30 AM', is_available: true },
      { start_time: '10:30 AM', end_time: '11:00 AM', is_available: true },
      { start_time: '11:00 AM', end_time: '11:30 AM', is_available: true },
      { start_time: '05:30 PM', end_time: '06:00 PM', is_available: true },
      { start_time: '06:00 PM', end_time: '06:30 PM', is_available: true },
      { start_time: '06:30 PM', end_time: '07:00 PM', is_available: true },
    ];
    if (!currentSlot.value) {
      currentSlot.value = availableSlots.value[0];
    }
    return;
  }

  try {
    slotsLoading.value = true;
    const dateStr = selectedBookingDate.value || props.selectedDate || new Date().toISOString().split('T')[0];
    const activeType = props.consultationType === 'home' ? 'home' : selectedConsultationMode.value;
    const res = await api.apiRequest({
      service: 'DOCTOR_SLOTS',
      filter: { id: docId, date: dateStr, type: activeType, no_cache: 1 },
    });
    if (res.status && Array.isArray(res.data?.slots)) {
      availableSlots.value = res.data.slots;
      const firstAvailable = availableSlots.value.find(
        (s: any) => s.is_available && !isSlotTooSoon(dateStr, s.start_time, liveNow.value)
      );

      // Match target preselected/appointment time slot if provided
      const targetTime = props.selectedSlot?.start_time || props.appointment?.start_time || currentSlot.value?.start_time;
      if (targetTime) {
        const targetMins = toMinutes(targetTime);
        const matched = availableSlots.value.find((s: any) => toMinutes(s.start_time) === targetMins);
        if (matched && matched.is_available && !isSlotTooSoon(dateStr, matched.start_time, liveNow.value)) {
          currentSlot.value = matched;
        } else if (props.appointment?.start_time) {
          const currentBookedSlot = {
            start_time: props.appointment.start_time,
            end_time: props.appointment.end_time || '',
            is_available: true,
          };
          availableSlots.value.unshift(currentBookedSlot);
          availableSlots.value.sort((a, b) => toMinutes(a.start_time) - toMinutes(b.start_time));
          currentSlot.value = currentBookedSlot;
        } else if (firstAvailable) {
          currentSlot.value = firstAvailable;
        } else {
          currentSlot.value = null;
        }
      } else if (firstAvailable) {
        currentSlot.value = firstAvailable;
      } else {
        currentSlot.value = null;
      }
    }
  } catch (err) {
    availableSlots.value = [
      { start_time: '10:00 AM', end_time: '10:30 AM', is_available: true },
      { start_time: '10:30 AM', end_time: '11:00 AM', is_available: true },
      { start_time: '11:00 AM', end_time: '11:30 AM', is_available: true },
      { start_time: '05:30 PM', end_time: '06:00 PM', is_available: true },
      { start_time: '06:00 PM', end_time: '06:30 PM', is_available: true },
    ];
    if (!currentSlot.value) {
      currentSlot.value = availableSlots.value[0];
    }
  } finally {
    slotsLoading.value = false;
  }
};

const submitGuestAndBook = async () => {
  if (!isGuestValid.value || guestSubmitting.value || submitting.value) return;
  const pwd = guestForm.value.password.trim();
  guestSubmitting.value = true;
  try {
    const res = await api.apiRequest({
      module: 'auth',
      service: 'GUEST_CHECKOUT',
      payload: {
        name: guestForm.value.name.trim(),
        phone: guestForm.value.phone.trim(),
        ...(pwd ? { password: pwd } : {}),
      },
    });
    if (res?.status && res?.data) {
      if (res.data.token && res.data.user) {
        authStore.setAuth(res.data.user, res.data.token);
        await submitBooking();
      } else if (res.data.guest_booking_token) {
        await submitBooking({
          guestToken: res.data.guest_booking_token,
          bookedOutsideAccount: true,
        });
      }
    }
  } catch (err: any) {
    toast.error(err?.message ? t(err.message) : t('Booking failed. Please try again.'));
  } finally {
    guestSubmitting.value = false;
  }
};

const openExistingUserLogin = () => {
  const dateStr = selectedBookingDate.value || props.selectedDate || toLocalYMD(new Date());
  const bookingModal = useBookingModal();
  bookingModal.requestAuthBeforeSubmit(
    {
      doctor: props.doctor,
      service: props.service,
      examination: props.examination,
      date: dateStr,
      slot: currentSlot.value,
      type: isExamination.value ? 'examination' : 'consultation',
      consultationType: props.consultationType,
    },
    (authRes) => submitBooking(authRes)
  );
};

const submitBooking = async (guestAuth?: { guestToken?: string; bookedOutsideAccount?: boolean }) => {
  try {
    liveNow.value = new Date();
    const dateStr = selectedBookingDate.value || props.selectedDate || toLocalYMD(liveNow.value);
    const slot = currentSlot.value || { start_time: '10:00:00', end_time: '10:30:00' };

    if (isSlotTooSoon(dateStr, slot.start_time, liveNow.value)) {
      toast.error(t('Appointments must be booked at least 2 hours in advance'));
      currentSlot.value = filteredSlots.value.find((s: any) => s.is_available) || null;
      currentStep.value = 1;
      return;
    }

    // Final-step authentication gate: let guest pick doctor/service/date/slot/payment first
    const authStore = useAuthStore();
    if (!authStore.initialized) {
      authStore.initAuth();
    }
    if (!authStore.isAuthenticated && !guestAuth?.guestToken) {
      const bookingModal = useBookingModal();
      bookingModal.requestAuthBeforeSubmit(
        {
          doctor: props.doctor,
          service: props.service,
          examination: props.examination,
          date: dateStr,
          slot,
          type: isExamination.value ? 'examination' : 'consultation',
          consultationType: props.consultationType,
        },
        (authRes) => submitBooking(authRes)
      );
      return;
    }

    // Case 1: Rescheduling an existing pending appointment
    if (props.appointment?.id) {
      if (props.appointment.status === 'completed') {
        toast.error(t('Cannot reschedule appointment after attendance and completion'));
        return;
      }
      if (props.appointment.status !== 'pending') {
        toast.error(t('Cannot modify confirmed appointment. Please contact clinic.'));
        return;
      }

      const rescheduleRes = await api.apiRequest({
        service: 'RESCHEDULE_APPOINTMENT',
        filter: { id: props.appointment.id },
        payload: {
          date: dateStr,
          start_time: to24Hour(slot.start_time),
          end_time: slot.end_time ? to24Hour(slot.end_time) : to24Hour(slot.start_time),
        },
      });

      confirmedAppointment.value = rescheduleRes?.data || props.appointment;
      currentStep.value = 4;
      toast.success(t('Booking rescheduled successfully!'));
      emit('booking-completed', confirmedAppointment.value);
      return;
    }

    // Case 2: Creating a brand new appointment
    const isOffer = Boolean(props.service?.is_offer);
    const docId = props.doctor?.id || props.appointment?.doctor?.id || undefined;
    const payload = {
      doctor_id: docId,
      examination_id: !isOffer ? (props.examination?.id || props.service?.id || undefined) : undefined,
      service_id: !isOffer ? (props.examination?.id || props.service?.id || undefined) : undefined,
      offer_id: isOffer ? props.service?.id : undefined,
      date: dateStr,
      start_time: to24Hour(slot.start_time),
      end_time: slot.end_time ? to24Hour(slot.end_time) : to24Hour(slot.start_time),
      type: 'consultation',
      consultation_type: (!isExamination.value && !isOffer.value)
        ? (props.consultationType === 'home' ? 'home' : (hasOnlineConsultation.value ? selectedConsultationMode.value : 'clinic'))
        : 'clinic',
      service_kind: (!isExamination.value && !isOffer.value) ? selectedServiceKind.value : 'consultation',
      payment_method: selectedMethod.value === 'cash' ? 'cash' : 'paymob',
      promocode: promoApplied.value ? appliedPromoCode.value : undefined,
      discount: promoDiscount.value,
      guest_booking_token: guestAuth?.guestToken || undefined,
      notes: isOffer 
        ? `حجز عرض طبي: ${props.service?.name}` 
        : (isExamination.value
          ? `حجز خدمة طبية: ${props.service?.name || props.examination?.name}`
          : (props.consultationType === 'home'
            ? `حجز زيارة منزلية (${selectedServiceKind.value === 'follow_up' ? 'استشارة' : selectedServiceKind.value === 'session' ? 'جلسة' : 'كشف'})`
            : (selectedConsultationMode.value === 'online'
              ? `استشارة طبية أونلاين عبر Google Meet (${selectedServiceKind.value === 'follow_up' ? 'استشارة' : selectedServiceKind.value === 'session' ? 'جلسة' : 'كشف'})`
              : `حجز ${selectedServiceKind.value === 'follow_up' ? 'استشارة طبية' : selectedServiceKind.value === 'session' ? 'جلسة طبية' : 'كشف طبي'}`))),
    };

    const appointmentRes = await api.apiRequest({
      service: 'BOOK_APPOINTMENT',
      payload: payload as any,
    });

    const createdAppointment = appointmentRes?.data?.appointment || appointmentRes?.data;
    const createdInvoice = appointmentRes?.data?.invoice;
    activePaymentAppointment.value = createdAppointment;
    activePaymentInvoice.value = createdInvoice;

    confirmedAppointment.value = createdAppointment || {
      id: 'apt-' + Date.now(),
      doctor: props.doctor,
      date: dateStr,
      start_time: slot.start_time,
    };

    // If Paymob Online Payment is selected
    if (selectedMethod.value === 'paymob' && !isAdmin.value && totalFee.value > 0) {
      try {
        const payRes = await api.apiRequest({
          service: 'PAYMOB_INITIATE',
          payload: {
            appointment_id: createdAppointment?.id,
            invoice_id: createdInvoice?.id,
          },
        });

        if (payRes?.status && payRes?.data?.payment_url) {
          paymobIframeUrl.value = payRes.data.payment_url;
          showPaymobModal.value = true;
          return;
        }
      } catch (payErr) {
        console.warn('Paymob initiation fallback:', payErr);
      }
    }

    // Direct completion (cash or free service)
    currentStep.value = 4;
    toast.success(t('Appointment booked successfully!'));
    emit('booking-completed', confirmedAppointment.value);
  } catch (err: any) {
    const rawMsg = err?.data?.message || err?.message || 'Failed to complete booking';
    toast.error(t(rawMsg));
  }
};

const completePaymobPayment = async () => {
  try {
    completingPaymob.value = true;
    await api.apiRequest({
      service: 'PAYMOB_CONFIRM',
      payload: {
        appointment_id: activePaymentAppointment.value?.id,
        invoice_id: activePaymentInvoice.value?.id,
      },
    });
    showPaymobModal.value = false;
    currentStep.value = 4;
    toast.success(t('Payment completed successfully via Paymob!'));
    emit('booking-completed', confirmedAppointment.value);
  } catch (err: any) {
    showPaymobModal.value = false;
    currentStep.value = 4;
    emit('booking-completed', confirmedAppointment.value);
  } finally {
    completingPaymob.value = false;
  }
};

const closePaymobModal = () => {
  showPaymobModal.value = false;
  currentStep.value = 4;
};

const goToAppointments = () => {
  close();
  router.push('/patient/appointments');
};

const goToHome = () => {
  close();
  router.push('/');
};

const close = () => {
  emit('update:modelValue', false);
};

// 5. Watches (watch, watchEffect)
watch(
  () => availableServiceKinds.value,
  (kinds) => {
    if (kinds.length > 0 && !kinds.some((k) => k.key === selectedServiceKind.value)) {
      selectedServiceKind.value = kinds[0].key;
    }
  },
  { immediate: true }
);

watch(
  () => selectedConsultationMode.value,
  () => {
    if (props.isOpen && props.doctor?.id && !isExamination.value && !isOffer.value) {
      currentSlot.value = null;
      DOCTOR_AVAILABLE_DAYS();
    }
  }
);
watch(
  () => [props.modelValue, props.doctor, props.service, props.examination, props.appointment],
  async ([isOpen]) => {
    if (isOpen) {
      liveNow.value = new Date();
      dismissedHolidayIds.value = loadDismissedHolidays();
      avatarLoadError.value = false;
      currentStep.value = 1;
      confirmedAppointment.value = null;
      guestForm.value = { name: '', phone: '', password: '' };
      showGuestPassword.value = false;
      selectedType.value = props.initialType || props.appointment?.type || 'consultation';
      selectedConsultationMode.value = props.consultationType === 'online' ? 'online' : 'clinic';
      selectedMethod.value = 'cash';
      removePromo();
      showPaymobModal.value = false;

      // Fetch fresh doctor & clinic details if booking a doctor
      detailedDoctor.value = null;
      const docId = props.doctor?.id || props.appointment?.doctor_id || props.appointment?.doctor?.id;
      if (docId && !isExamination.value && !isOffer.value) {
        try {
          const docRes = await api.apiRequest({
            service: 'DOCTOR_BY_ID',
            filter: { id: docId },
          });
          if (docRes?.data) {
            detailedDoctor.value = docRes.data;
          }
        } catch (e) {}
      }

      // Extract slot and date from appointment or props
      const aptDate = props.appointment?.date ? new Date(props.appointment.date).toISOString().split('T')[0] : '';
      const chosenDate = props.selectedDate || aptDate;
      if (chosenDate) {
        selectedBookingDate.value = chosenDate;
      }

      const initialSlot = props.selectedSlot || (props.appointment?.start_time ? { start_time: props.appointment.start_time, end_time: props.appointment.end_time } : null);
      currentSlot.value = initialSlot;

      await Promise.all([DOCTOR_AVAILABLE_DAYS(), CLIENT_ACTIVE_HOLIDAYS()]);
    }
  },
  { immediate: true }
);

watch(liveNow, (nowVal) => {
  if (!props.modelValue || currentStep.value !== 1 || !currentSlot.value) return;
  const dateStr = selectedBookingDate.value || props.selectedDate || toLocalYMD(nowVal);
  if (isSlotTooSoon(dateStr, currentSlot.value.start_time, nowVal)) {
    currentSlot.value = filteredSlots.value.find((s: any) => s.is_available) || null;
  }
});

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
.holiday-notice-banner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  padding: 12px 32px;
  border-radius: 14px;
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  color: var(--unity-text-main);

  .holiday-banner-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: rgba(245, 158, 11, 0.12);
    color: #d97706;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-bottom: 4px;
  }

  .holiday-banner-text {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    min-width: 0;

    strong {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--unity-text-main);
      line-height: 1.4;
    }

    small {
      font-size: 0.7rem;
      color: var(--unity-text-dim);
      font-weight: 600;
    }
  }

  .holiday-close-btn {
    position: absolute;
    top: 8px;
    inset-inline-end: 8px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: none;
    background: var(--unity-bg);
    color: var(--unity-text-dim);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.7rem;
    cursor: pointer;
  }
}

.booking-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @media (min-width: 640px) {
    align-items: center;
    padding: 24px;
  }
}

.booking-container {
  width: 100%;
  max-width: 480px;
  max-height: 90dvh;
  background: var(--unity-bg);
  border-radius: 28px 28px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);

  @media (min-width: 640px) {
    border-radius: 28px;
    max-width: 540px;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3);
  }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

.booking-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--unity-border-light);
  background: var(--unity-surface);

  .top-nav-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 1px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: var(--unity-surface);
      transform: scale(1.05);
    }
  }

  .top-title {
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--unity-text-main);
  }

  .avatar-wrap {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
  }
}

// Step Indicator Bar
.booking-steps-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: var(--unity-surface);
  border-bottom: 1px solid var(--unity-border-light);

  .step-pill {
    display: flex;
    align-items: center;
    gap: 8px;

    .circle {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--unity-border);
      color: var(--unity-text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 700;
      transition: all 0.25s;
    }

    .label {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--unity-text-muted);
      transition: color 0.25s;
    }

    &.active {
      .circle {
        background: var(--unity-primary);
        color: #fff;
        box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.2);
      }
      .label {
        color: var(--unity-primary);
        font-weight: 700;
      }
    }

    &.done {
      .circle {
        background: var(--unity-accent);
        color: #fff;
      }
      .label {
        color: var(--unity-primary-hover);
      }
    }
  }

  .step-connector {
    flex: 1;
    height: 2px;
    background: var(--unity-border);
    margin: 0 12px;
    transition: background 0.25s;

    &.active {
      background: var(--unity-primary);
    }
  }
}

// Timer Banner
.timer-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background: #f0fdf4;
  border-bottom: 1px solid #dcfce7;

  .timer-badge {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.74rem;
    color: var(--unity-primary);
    font-weight: 600;

    .live-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--unity-accent);
      animation: pulse 1.5s infinite;
    }
  }

  .timer-countdown {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.82rem;
    font-weight: 800;
    color: var(--unity-primary);
  }
}

@keyframes pulse {
  0% { transform: scale(0.95); opacity: 0.7; }
  50% { transform: scale(1.3); opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.7; }
}

.booking-scroll-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.step-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

// Service Kind Selector Box
.service-kind-box {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 18px;
  padding: 14px;
  margin-bottom: 16px;

  .box-head {
    margin-bottom: 10px;

    .box-title {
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
  }

  .service-kind-pills {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
    gap: 8px;

    .service-kind-pill {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 10px 8px;
      border-radius: 12px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-main);
      cursor: pointer;
      transition: all 0.2s ease;

      .kind-name {
        font-size: 0.84rem;
        font-weight: 700;
      }

      .kind-fee {
        font-size: 0.74rem;
        font-weight: 600;
        color: var(--unity-text-dim);
      }

      &.active {
        background: rgba(var(--unity-primary-rgb), 0.08);
        border-color: var(--unity-primary);
        color: var(--unity-primary);

        .kind-fee {
          color: var(--unity-primary);
        }
      }
    }
  }
}

// Doctor Summary Card
.doctor-summary-card {
  position: relative;
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--unity-shadow-subtle);
  margin-bottom: 20px;

  .doc-badge-rating {
    position: absolute;
    top: 14px;
    inset-inline-end: 14px;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    font-size: 0.75rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 12px;

    &.exam-badge {
      background: rgba(var(--unity-primary-rgb), 0.12);
      color: var(--unity-primary);
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.72rem;
    }
  }

  .doc-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;

    .doc-avatar-wrap {
      position: relative;
      width: 52px;
      height: 52px;
      flex-shrink: 0;

      .doc-avatar {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .doc-initial-avatar {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.3rem;
        }

        .exam-icon-circle {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(var(--unity-primary-rgb), 0.12) 0%, rgba(var(--unity-accent-rgb), 0.22) 100%);
          color: var(--unity-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.35rem;
          border: 2px solid var(--unity-primary-tint);
        }
      }

      .verified-tick {
        position: absolute;
        bottom: -2px;
        inset-inline-end: -2px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--unity-accent);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.60rem;
        border: 2px solid var(--unity-surface);
        z-index: 2;
      }
    }

    .doc-info {
      h4 {
        font-size: 1rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }

      .doc-spec {
        font-size: 0.76rem;
        color: var(--unity-text-muted);
        margin-top: 2px;
      }
    }
  }

  .doc-meta-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: var(--unity-bg);
    border-radius: 14px;
    padding: 10px 12px;

    .meta-item {
      display: flex;
      align-items: center;
      gap: 8px;

      .meta-icon {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        background: var(--unity-surface);
        border: 1px solid var(--unity-border);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.85rem;
      }

      .meta-text {
        display: flex;
        flex-direction: column;

        .meta-label {
          font-size: 0.66rem;
          color: var(--unity-text-dim);
        }

        .meta-val {
          font-size: 0.76rem;
          color: var(--unity-text-main);
          font-weight: 700;
        }
      }
    }
  }

  .consultation-mode-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed var(--unity-border);

    .mode-btn {
      flex: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 38px;
      padding: 0 10px;
      border-radius: 10px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-surface);
      color: var(--unity-text-muted);
      font-size: 0.80rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;

      i {
        font-size: 0.88rem;
      }

      &:hover {
        border-color: var(--unity-primary);
        color: var(--unity-primary);
      }

      &.active {
        border-color: var(--unity-primary);
        background: rgba(var(--unity-primary-rgb), 0.08);
        color: var(--unity-primary);
        font-weight: 700;
      }
    }
  }
}

// Booking Type Selector
.booking-type-box {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 14px;
  box-shadow: var(--unity-shadow-subtle);

  .type-box-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
    flex-wrap: wrap;

    .type-box-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--unity-text-main);

      i {
        color: var(--unity-primary);
        font-size: 0.95rem;
      }
    }

    .locked-note {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.66rem;
      color: #b45309;
      background: #fef3c7;
      padding: 3px 8px;
      border-radius: 8px;
      font-weight: 600;
    }
  }

  .type-options-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;

    .type-opt-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding: 12px;
      border-radius: 16px;
      background: var(--unity-bg);
      border: 1.5px solid var(--unity-border);
      cursor: pointer;
      text-align: start;
      transition: all 0.2s ease;

      .opt-top {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        margin-bottom: 6px;

        .opt-radio {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          border: 1.5px solid var(--unity-border);
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;

          .radio-dot {
            width: 9px;
            height: 9px;
            border-radius: 50%;
            background: var(--unity-primary);
          }

          .lock-icon {
            font-size: 0.65rem;
            color: var(--unity-text-dim);
          }
        }

        .opt-label {
          font-size: 0.84rem;
          font-weight: 700;
          color: var(--unity-text-main);
        }
      }

      .opt-price {
        display: flex;
        align-items: baseline;
        gap: 4px;
        margin-bottom: 4px;

        .val {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--unity-primary-dark);
        }

        .cur {
          font-size: 0.72rem;
          color: var(--unity-text-muted);
          font-weight: 600;
        }
      }

      .opt-sub {
        font-size: 0.66rem;
        color: var(--unity-text-muted);
        line-height: 1.3;

        &.unlocked-sub {
          color: var(--unity-primary);
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }

        &.locked-sub {
          color: #9ca3af;
          font-style: italic;
        }
      }

      &.selected {
        border-color: var(--unity-primary);
        background: #f0fdf4;
        box-shadow: 0 4px 12px -2px rgba(var(--unity-primary-rgb), 0.15);

        .opt-radio {
          border-color: var(--unity-primary);
        }
      }

      &.is-locked {
        opacity: 0.6;
        cursor: not-allowed;
        background: #f9fafb;
        border-color: #e5e7eb;
      }
    }
  }
}

// Date Selection Box
.date-selection-box {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 14px;
  box-shadow: var(--unity-shadow-subtle);
  margin-bottom: 20px;

  .box-head {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 12px;

    .box-head-top {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .box-title {
        font-size: 0.86rem;
        font-weight: 700;
        color: var(--unity-text-main);
        display: flex;
        align-items: center;
        gap: 6px;

        i {
          color: var(--unity-primary);
        }
      }

      .date-current-badge {
        font-size: 0.72rem;
        color: var(--unity-primary);
        font-weight: 700;
        background: var(--unity-primary-light);
        padding: 3px 8px;
        border-radius: 8px;
      }
    }

    .view-mode-toggle-group {
      display: flex;
      align-items: center;
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      border-radius: 12px;
      padding: 3px;
      gap: 4px;

      .view-toggle-pill {
        flex: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 9px;
        border: none;
        background: transparent;
        font-size: 0.76rem;
        font-weight: 600;
        color: var(--unity-text-muted);
        cursor: pointer;
        transition: all 0.2s ease;

        i {
          font-size: 0.78rem;
        }

        &.active {
          background: var(--unity-surface);
          color: var(--unity-primary);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
          font-weight: 700;
        }
      }
    }
  }

  .calendar-view-wrap {
    margin-top: 4px;
    animation: fadeInCal 0.22s ease-in-out;
  }

  @keyframes fadeInCal {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .days-scroll-row {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }

    .day-chip-btn {
      flex: 0 0 64px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 8px 6px;
      border-radius: 14px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-bg);
      cursor: pointer;
      transition: all 0.2s;

      .day-lbl {
        font-size: 0.66rem;
        color: var(--unity-text-muted);
        font-weight: 600;
      }

      .day-num {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--unity-text-main);
        margin-top: 2px;
      }

      &.active {
        background: var(--unity-primary-dark);
        border-color: var(--unity-primary-dark);
        color: #fff;

        .day-lbl {
          color: rgba(255, 255, 255, 0.8);
        }

        .day-num {
          color: #fff;
        }
      }

      &.open-cal-chip {
        border-style: dashed;
        border-color: var(--unity-primary);
        color: var(--unity-primary);
        background: rgba(var(--unity-accent-rgb), 0.05);

        i {
          font-size: 0.95rem;
          color: var(--unity-primary);
          margin-bottom: 2px;
        }

        .day-lbl {
          color: var(--unity-primary);
          font-weight: 700;
        }
      }
    }
  }

  .days-loading {
    padding: 16px;
    text-align: center;
    font-size: 0.8rem;
    color: var(--unity-text-muted);
  }

  .empty-days-alert {
    padding: 18px 12px;
    text-align: center;
    background: var(--unity-bg);
    border-radius: 12px;
    color: var(--unity-text-muted);
    font-size: 0.8rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    i {
      font-size: 1.1rem;
      color: #eab308;
    }
  }
}

// Slot Selection Box
.slot-selection-box {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 14px;
  box-shadow: var(--unity-shadow-subtle);
  margin-bottom: 20px;

  .box-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    .box-title {
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--unity-text-main);
      display: flex;
      align-items: center;
      gap: 6px;

      i {
        color: var(--unity-primary);
      }
    }

    .selected-slot-preview {
      font-size: 0.74rem;
      color: #fff;
      background: var(--unity-primary);
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 8px;
    }
  }

  .slots-loading {
    padding: 20px;
    text-align: center;
    font-size: 0.82rem;
    color: var(--unity-text-muted);
  }

  .slots-chips {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;

    .slot-chip {
      padding: 10px 8px;
      border-radius: 12px;
      border: 1.5px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-main);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      transition: all 0.2s;

      .slot-tick {
        font-size: 0.7rem;
      }

      &.is-booked,
      &:disabled {
        background: var(--unity-surface-muted);
        border-color: var(--unity-border);
        color: var(--unity-text-dim);
        cursor: not-allowed;
        opacity: 0.45;
        pointer-events: none;
        box-shadow: none;
      }

      &.active {
        background: var(--unity-primary);
        border-color: var(--unity-primary);
        color: #fff;
        box-shadow: 0 4px 12px rgba(var(--unity-primary-rgb), 0.25);
      }
    }
  }

  .empty-slots {
    padding: 24px 16px;
    text-align: center;
    color: var(--unity-text-muted);
    font-size: 0.8rem;

    i {
      font-size: 1.8rem;
      color: var(--unity-text-dim);
      margin-bottom: 6px;
      display: block;
    }
  }
}

// Step 2 Review Card
.appointment-review-card {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--unity-shadow-subtle);

  .review-head {
    display: flex;
    align-items: center;
    gap: 12px;

    .rev-doc-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .doc-initial-avatar {
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1.2rem;
      }

      .exam-icon-circle {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: linear-gradient(135deg, rgba(var(--unity-primary-rgb), 0.12) 0%, rgba(var(--unity-accent-rgb), 0.22) 100%);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
        border: 2px solid var(--unity-primary-tint);
      }
    }

    .rev-details {
      flex: 1;

      h4 {
        font-size: 0.98rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }

      .rev-clinic {
        font-size: 0.74rem;
        color: var(--unity-text-muted);
        margin-top: 2px;
      }

      .rev-type-pill {
        display: inline-block;
        font-size: 0.68rem;
        font-weight: 700;
        color: var(--unity-primary);
        background: var(--unity-primary-light);
        padding: 2px 8px;
        border-radius: 8px;
        margin-top: 4px;
      }
    }
  }

  .rev-divider {
    height: 1px;
    background: var(--unity-border-light);
    margin: 12px 0;
  }

  .rev-schedule-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--unity-bg);
    padding: 10px 12px;
    border-radius: 12px;

    .sch-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--unity-text-main);

      i {
        color: var(--unity-primary);
      }
    }

    .change-slot-btn {
      background: none;
      border: none;
      color: var(--unity-primary);
      font-size: 0.72rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

// Promocode Section
.promocode-section {
  .promo-box {
    background: var(--unity-surface);
    border: 1.5px solid var(--unity-border);
    border-radius: 18px;
    padding: 12px;
    box-shadow: var(--unity-shadow-subtle);

    .promo-input-wrapper {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      border-radius: 12px;
      padding: 4px 6px 4px 12px;

      .promo-lead-icon {
        color: var(--unity-primary);
        font-size: 1.1rem;
      }

      .promo-input {
        flex: 1;
        border: none;
        background: transparent;
        font-size: 0.85rem;
        font-weight: 700;
        color: var(--unity-text-main);
        outline: none;
        padding: 6px 0;
        letter-spacing: 0.5px;

        &::placeholder {
          font-weight: 400;
          color: var(--unity-text-muted);
        }
      }

      .promo-action-btn {
        padding: 7px 14px;
        border-radius: 9px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        border: none;
        transition: all 0.2s;

        &.apply-btn {
          background: var(--unity-primary);
          color: #fff;

          &:disabled {
            opacity: 0.45;
            cursor: not-allowed;
          }

          &:not(:disabled):hover {
            background: var(--unity-primary-dark);
          }
        }

        &.remove-btn {
          background: #fee2e2;
          color: #b91c1c;

          &:hover {
            background: #fecaca;
          }
        }
      }
    }

    .promo-msg-line {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0 4px;

      &.success {
        color: var(--unity-primary);
      }

      &.error {
        color: #dc2626;
      }
    }
  }
}

// Summary Card
.summary-card {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--unity-shadow-subtle);

  .card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    h5 {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }

    .tax-badge {
      font-size: 0.7rem;
      color: var(--unity-primary);
      background: var(--unity-primary-light);
      padding: 3px 8px;
      border-radius: 8px;
      font-weight: 600;
    }
  }

  .fee-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.82rem;
    color: var(--unity-text-muted);
    margin-bottom: 8px;

    .fee-val {
      font-weight: 700;
      color: var(--unity-text-main);
    }

    &.promo-discount-row {
      color: var(--unity-primary);

      .discount-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 700;
      }

      .discount-val {
        color: var(--unity-primary);
        font-weight: 800;
      }
    }
  }

  .fee-divider {
    height: 1px;
    background: var(--unity-border-light);
    margin: 10px 0;
  }

  .total-row {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .total-info {
      display: flex;
      flex-direction: column;

      .total-label {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }

      .total-note {
        font-size: 0.68rem;
        color: var(--unity-text-dim);
      }
    }

    .total-price {
      display: flex;
      align-items: baseline;
      gap: 4px;

      .currency {
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--unity-primary-dark);
      }

      .number {
        font-size: 1.4rem;
        font-weight: 800;
        color: var(--unity-primary-dark);
      }
    }
  }
}

// Payment Method Section
.payment-method-section {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--unity-shadow-subtle);

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    h5 {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }

    .secure-tag {
      font-size: 0.7rem;
      color: var(--unity-primary);
      display: flex;
      align-items: center;
      gap: 4px;
      font-weight: 600;
    }
  }

  .payment-options {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .pay-opt {
      display: flex;
      align-items: center;
      padding: 12px 14px;
      border: 1.5px solid var(--unity-border);
      border-radius: 14px;
      background: var(--unity-bg);
      cursor: pointer;
      transition: all 0.2s;

      .opt-radio {
        margin-inline-end: 12px;
        flex-shrink: 0;
        display: flex;
        align-items: center;

        .circle-check {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--unity-primary);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
        }

        .circle-empty {
          display: block;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 1.5px solid var(--unity-border);
          background: var(--unity-surface);
        }
      }

      .opt-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 3px;

        .opt-brand-title {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;

          .paymob-pill-tag {
            background: var(--unity-slate);
            color: #fff;
            font-size: 0.62rem;
            font-weight: 700;
            padding: 2px 7px;
            border-radius: 999px;
            white-space: nowrap;
            line-height: 1.3;
          }
        }

        strong {
          font-size: 0.86rem;
          color: var(--unity-text-main);
          font-weight: 700;
        }

        small {
          font-size: 0.72rem;
          color: var(--unity-text-dim);
          line-height: 1.4;
        }
      }

      .opt-brand {
        flex-shrink: 0;
        margin-inline-start: 10px;
        font-size: 1.25rem;
        color: var(--unity-text-muted);
      }

      &.selected {
        border-color: var(--unity-primary);
        background: var(--unity-primary-light);
      }

      &.is-disabled {
        opacity: 0.55;
        cursor: not-allowed;
        pointer-events: none;
        background: var(--unity-surface-soft);

        .paymob-pill-tag {
          background: var(--unity-text-muted) !important;
          color: #fff !important;
        }

        strong, small, .opt-brand {
          color: var(--unity-text-dim) !important;
        }
      }
    }
  }
}

// Paymob In-App Checkout Modal Overlay
.paymob-checkout-overlay {
  position: fixed;
  inset: 0;
  z-index: 10050;
  background: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;

  .paymob-checkout-card {
    background: #ffffff;
    width: 100%;
    max-width: 480px;
    height: 85dvh;
    max-height: 700px;
    border-radius: 24px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);

    .paymob-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      background: #0f172a;
      color: #ffffff;

      .header-brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        font-size: 0.95rem;

        i {
          color: #38bdf8;
          font-size: 1.1rem;
        }
      }

      .paymob-close-btn {
        background: rgba(255, 255, 255, 0.15);
        border: none;
        color: #ffffff;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: rgba(255, 255, 255, 0.25);
        }
      }
    }

    .paymob-sandbox-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      background: #f0f9ff;
      border-bottom: 1px solid #bae6fd;

      .sandbox-info {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.74rem;
        font-weight: 600;
        color: #0369a1;

        .sandbox-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #0284c7;
          display: inline-block;
        }
      }

      .simulate-success-btn {
        background: var(--unity-primary);
        color: #ffffff;
        border: none;
        padding: 5px 12px;
        border-radius: 8px;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: var(--unity-primary-hover);
        }

        &:disabled {
          opacity: 0.5;
        }
      }
    }

    .paymob-iframe-container {
      flex: 1;
      width: 100%;
      position: relative;
      background: #f8fafc;

      .paymob-iframe {
        width: 100%;
        height: 100%;
        border: none;
      }

      .paymob-loading {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        color: #64748b;
        font-size: 0.85rem;

        i {
          font-size: 2rem;
          color: #0284c7;
        }
      }
    }
  }
}

// Step 3 Success Screen
.success-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 10px 0 20px;

  .success-ring-wrap {
    margin-bottom: 12px;

    .success-ring {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      box-shadow: 0 8px 24px rgba(var(--unity-primary-rgb), 0.35);
      animation: scalePop 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
  }

  @keyframes scalePop {
    0% { transform: scale(0); opacity: 0; }
    80% { transform: scale(1.1); }
    100% { transform: scale(1); opacity: 1; }
  }

  h3 {
    font-size: 1.15rem;
    font-weight: 800;
    color: var(--unity-text-main);
  }

  .success-sub {
    font-size: 0.8rem;
    color: var(--unity-text-muted);
    margin-top: 4px;
    max-width: 320px;
  }

  .ticket-card {
    width: 100%;
    background: var(--unity-surface);
    border: 1.5px solid var(--unity-border);
    border-radius: 20px;
    padding: 16px;
    margin: 18px 0;
    box-shadow: var(--unity-shadow-subtle);
    text-align: start;

    .ticket-head {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .ref-label {
        font-size: 0.74rem;
        color: var(--unity-text-muted);
        font-weight: 600;
      }

      .ref-code {
        font-size: 0.88rem;
        color: var(--unity-primary);
        font-weight: 800;
        letter-spacing: 0.5px;
      }
    }

    .ticket-dashed-line {
      height: 1px;
      border-top: 1.5px dashed var(--unity-border);
      margin: 12px 0;
    }

    .ticket-body {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .ticket-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.78rem;

        .lbl {
          color: var(--unity-text-dim);
          display: flex;
          align-items: center;
          gap: 6px;

          i {
            color: var(--unity-primary);
            font-size: 0.85rem;
          }
        }

        .val {
          color: var(--unity-text-main);
          font-weight: 700;

          &.type-highlight {
            color: var(--unity-primary);
            background: var(--unity-primary-light);
            padding: 2px 8px;
            border-radius: 6px;
          }
        }
      }
    }
  }

  .success-actions {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;

    .btn-primary-action {
      width: 100%;
      padding: 14px;
      border-radius: 16px;
      background: var(--unity-primary);
      color: #fff;
      border: none;
      font-size: 0.92rem;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s;
      box-shadow: 0 6px 16px rgba(var(--unity-primary-rgb), 0.3);

      &:hover {
        background: var(--unity-primary-dark);
      }
    }

    .btn-secondary-action {
      width: 100%;
      padding: 12px;
      border-radius: 16px;
      background: var(--unity-bg);
      color: var(--unity-text-main);
      border: 1px solid var(--unity-border);
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;

      &:hover {
        background: var(--unity-surface);
      }
    }
  }
}

// Bottom Action Bar
.booking-bottom-action {
  padding: 14px 20px max(48px, calc(env(safe-area-inset-bottom, 24px) + 24px));
  border-top: 1px solid var(--unity-border-light);
  background: var(--unity-surface);

  .confirm-pay-btn {
    width: 100%;
    padding: 14px;
    border-radius: 16px;
    background: var(--unity-primary-dark);
    color: #fff;
    border: none;
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.25s;
    box-shadow: 0 6px 20px -3px rgba(var(--unity-primary-rgb), 0.4);

    &:hover:not(:disabled) {
      background: var(--unity-primary-hover);
      transform: translateY(-2px);
    }

    &:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      box-shadow: none;
      transform: none;
    }
  }
}

.step-3-guest-view {
  .guest-details-card {
    background: var(--unity-surface);
    border: 1.5px solid var(--unity-border);
    border-radius: 18px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .guest-card-head {
    display: flex;
    align-items: center;
    gap: 10px;

    .guest-icon-pill {
      width: 38px;
      height: 38px;
      border-radius: 12px;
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
      font-size: 0.94rem;
      font-weight: 800;
      color: var(--unity-text-main);
    }

    p {
      margin: 2px 0 0;
      font-size: 0.76rem;
      color: var(--unity-text-dim);
    }
  }

  .guest-form-fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .guest-field-group {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .guest-field-label {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }

    .guest-input-shell {
      position: relative;
      display: flex;
      align-items: center;
      height: 46px;
      background: var(--unity-bg);
      border: 1.5px solid var(--unity-border);
      border-radius: 12px;
      padding: 0 12px;
      gap: 8px;

      &:focus-within {
        border-color: var(--unity-primary);
        background: var(--unity-surface);
        box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.12);
      }

      .field-icon {
        font-size: 0.9rem;
        color: var(--unity-text-dim);
      }

      input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: none;
        background: transparent;
        outline: none;
        font-family: inherit;
        font-size: 0.88rem;
        color: var(--unity-text-main);
      }

      .eye-toggle-btn {
        background: transparent;
        border: none;
        color: var(--unity-text-dim);
        cursor: pointer;
        padding: 4px;
        display: inline-flex;
        align-items: center;
      }
    }

    .guest-password-hint {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      font-size: 0.74rem;
      line-height: 1.45;
      color: var(--unity-text-dim);

      i {
        font-size: 0.8rem;
        color: var(--unity-primary);
        margin-top: 2px;
        flex-shrink: 0;
      }
    }
  }

  .guest-login-switch {
    display: flex;
    justify-content: center;
    padding-top: 4px;
    border-top: 1px dashed var(--unity-border);

    .guest-login-link {
      background: transparent;
      border: none;
      color: var(--unity-primary);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      padding: 4px 8px;
    }
  }
}
</style>
