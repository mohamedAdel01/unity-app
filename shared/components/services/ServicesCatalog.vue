<template>
  <div class="catalog-container">
    <!-- Hospital-Wide Holiday Banner -->
    <div v-if="hospitalHolidayBanner && !isHolidayDismissed(hospitalHolidayBanner.id)" class="holiday-inline-banner">
      <div class="holiday-icon-pill">
        <i class="pi pi-info-circle"></i>
      </div>
      <div class="holiday-banner-info">
        <strong>{{ hospitalHolidayBanner.message }}</strong>
        <small dir="ltr">{{ hospitalHolidayBanner.start_date }} → {{ hospitalHolidayBanner.end_date }}</small>
      </div>
      <button
        type="button"
        class="holiday-close-btn"
        :aria-label="t('Close')"
        @click="dismissHolidayBanner(hospitalHolidayBanner.id)"
      >
        <i class="pi pi-times"></i>
      </button>
    </div>

    <!-- Search Bar -->
    <div class="search-box">
      <i class="pi pi-search"></i>
      <input 
        v-model="searchQuery" 
        type="text" 
        :placeholder="activeTab === 'services' 
          ? (selectedCategoryId ? t('Search service, lab test, or radiology...') : t('Search service or category...'))
          : (selectedClinicId ? t('Search by doctor name...') : t('Search doctor or clinic name...'))" 
      />
      <button v-if="searchQuery" type="button" class="clear-search-btn" @click="searchQuery = ''">
        <i class="pi pi-times"></i>
      </button>
    </div>

    <!-- Content: Services Tab -->
    <div v-if="activeTab === 'services'" class="tab-content-area">
      <!-- 1. Categories Grid/Stack View (Displayed first when no category selected) -->
      <div v-if="!selectedCategoryId" class="categories-selection-view">
        <!-- Upload Prescription CTA Card -->
        <button type="button" class="prescription-cta-card" @click="openPrescriptionModal">
          <div class="cta-icon-box">
            <i class="pi pi-file-arrow-up"></i>
          </div>
          <div class="cta-text">
            <strong>{{ t('Request Lab Tests via Prescription') }}</strong>
            <small>{{ t('Upload your prescription and our team will contact you') }}</small>
          </div>
          <i :class="[isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right', 'cta-arrow']"></i>
        </button>

        <div class="categories-section-head">
          <div class="section-title-wrap">
            <h4>{{ t('Select Category') }}</h4>
          </div>
          <span v-if="filteredCategories.length > 0" class="categories-count-badge">
            {{ filteredCategories.length }} {{ t('Categories') }}
          </span>
        </div>

        <!-- Vertical Stack of Category Cards (Matching Admin Design) -->
        <div v-if="filteredCategories.length > 0" class="categories-cards-stack">
          <div 
            v-for="cat in filteredCategories" 
            :key="cat.id" 
            class="entity-stack-card category-stack-card"
            @click="selectCategory(cat.id)"
          >
            <div class="card-top">
              <div class="icon-box category">
                <img
                  v-if="getExaminationCategoryIconSrc(cat.icon)"
                  :src="getExaminationCategoryIconSrc(cat.icon)!"
                  :alt="getLocalizedName(cat)"
                  class="clinic-svg-icon"
                />
                <i v-else :class="getCategoryIcon(cat)"></i>
              </div>
              <div class="entity-info">
                <h4>{{ getLocalizedName(cat) }}</h4>
                <p v-if="getLocalizedDesc(cat)" class="entity-desc">{{ getLocalizedDesc(cat) }}</p>
              </div>
              <div class="card-arrow-wrap">
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'"></i>
              </div>
            </div>

            <div class="card-footer">
              <span class="capacity-text">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="service-icon">
                  <path d="M6 18h8"/>
                  <path d="M3 22h18"/>
                  <path d="M14 22a7 7 0 1 0 0-14h-1"/>
                  <path d="M9 14h2"/>
                  <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/>
                  <path d="M12 6V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3"/>
                </svg>
                <span>{{ getCategoryCount(cat) }} {{ t('Services') }}</span>
              </span>

              <div class="view-action-btn">
                <span>{{ t('View Services') }}</span>
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'"></i>
              </div>
            </div>
          </div>
        </div>

        <AppListSkeleton v-else-if="isServicesLoading && !searchQuery.trim()" :count="4" />

        <div v-else-if="!searchQuery.trim()" class="empty-catalog-state">
          <i class="pi pi-folder-open"></i>
          <h5>{{ t('No categories available') }}</h5>
        </div>

        <!-- Global Examination Search Results (shown while searching from Categories view) -->
        <div v-if="searchQuery.trim()" class="global-exam-search-results">
          <div class="categories-section-head">
            <div class="section-title-wrap">
              <h4>{{ t('Matching Services') }}</h4>
            </div>
            <span v-if="filteredServices.length > 0" class="categories-count-badge">
              {{ filteredServices.length }} {{ t('Services') }}
            </span>
          </div>

          <AppVirtualList
            v-if="filteredServices.length > 0 || isServicesLoading"
            :items="filteredServices"
            :has-more="servicesHasMore"
            :loading="isServicesLoading"
            :page-size="10"
            @load-more="loadMoreServices"
          >
            <template #item="{ item: service }">
              <div class="service-item-card">
                <div class="service-main-row" @click="openExaminationPreview(service)">
                  <div class="card-side-icon">
                    <AppExamIcon :size="22" />
                  </div>
                  <div class="card-details">
                    <div class="details-top">
                      <h5>{{ getLocalizedName(service) }}</h5>
                      <span v-if="Number(service.price) > 0" class="price-tag">{{ service.price }} <small>{{ t('EGP') }}</small></span>
                      <span v-else class="price-tag price-tbd">{{ t('Depends on case') }}</span>
                    </div>
                    <p v-if="getLocalizedDesc(service)">{{ getLocalizedDesc(service) }}</p>
                  </div>
                </div>
                <button class="book-service-btn" @click="bookService(service)">
                  <span>{{ t('Book This Service') }}</span>
                  <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
                </button>
              </div>
            </template>
          </AppVirtualList>

          <div v-else-if="filteredCategories.length === 0" class="empty-catalog-state">
            <i class="pi pi-search"></i>
            <h5>{{ t('No services found matching your search') }}</h5>
          </div>
        </div>
      </div>

      <!-- 2. Services Drilldown View (When category chosen) -->
      <div v-else class="services-drilldown-view">
        <!-- Search Active Info Bar -->
        <div v-if="searchQuery" class="search-results-bar">
          <div class="results-meta">
            <i class="pi pi-search"></i>
            <span v-if="isServicesLoading">{{ t('Searching...') }}</span>
            <span v-else>{{ filteredServices.length }} {{ t('Services found') }}</span>
          </div>
          <button type="button" class="reset-search-btn" @click="searchQuery = ''">
            <i class="pi pi-times"></i>
            <span>{{ t('Clear search') }}</span>
          </button>
        </div>

        <!-- Categories Filter Pills (Matching Admin Services Pills) -->
        <div class="categories-chips-scroll category-pills-bar">
          <button 
            type="button" 
            class="cat-chip" 
            :class="{ 'active': !selectedCategoryId || selectedCategoryId === 'all' }"
            @click="selectCategory('all')"
          >
            <span>{{ t('All') }} ({{ allAvailableServices.length }})</span>
          </button>

          <button 
            v-for="cat in effectiveCategories" 
            :key="cat.id" 
            type="button" 
            class="cat-chip" 
            :class="{ 'active': String(selectedCategoryId) === String(cat.id) }"
            @click="selectCategory(cat.id)"
          >
            <span>{{ getLocalizedName(cat) }}</span>
            <span v-if="getCategoryCount(cat) !== undefined" class="chip-count">({{ getCategoryCount(cat) }})</span>
          </button>
        </div>

        <!-- Services Virtual List with Virtual Windowing -->
        <AppVirtualList
          :items="filteredServices"
          :has-more="servicesHasMore"
          :loading="isServicesLoading"
          :page-size="10"
          @load-more="loadMoreServices"
        >
          <template #item="{ item: service }">
            <div class="service-item-card">
              <div class="service-main-row" @click="openExaminationPreview(service)">
                <div class="card-side-icon">
                  <AppExamIcon :size="22" />
                </div>
                <div class="card-details">
                  <div class="details-top">
                    <h5>{{ getLocalizedName(service) }}</h5>
                    <span v-if="Number(service.price) > 0" class="price-tag">{{ service.price }} <small>{{ t('EGP') }}</small></span>
                    <span v-else class="price-tag price-tbd">{{ t('Depends on case') }}</span>
                  </div>
                  <p v-if="getLocalizedDesc(service)">{{ getLocalizedDesc(service) }}</p>
                </div>
              </div>
              <button class="book-service-btn" @click="bookService(service)">
                <span>{{ t('Book This Service') }}</span>
                <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
              </button>
            </div>
          </template>

          <template #empty>
            <div class="empty-catalog-state">
              <i class="pi pi-inbox"></i>
              <h5>{{ searchQuery ? t('No services found matching your search') : (selectedCategoryId ? t('No services in this category') : t('No services available')) }}</h5>
            </div>
          </template>
        </AppVirtualList>
      </div>
    </div>

    <!-- Content: Doctors Tab -->
    <div v-else class="tab-content-area">
      <!-- 1. Clinics Grid View (Displayed first when no clinic selected) -->
      <div v-if="!selectedClinicId" class="categories-selection-view">
        <div class="categories-section-head">
          <div class="section-title-wrap">
            <h4>{{ t('Select Clinic') }}</h4>
          </div>
          <span v-if="filteredClinics.length > 0" class="categories-count-badge">
            {{ filteredClinics.length }} {{ t('Clinics') }}
          </span>
        </div>

        <div v-if="filteredClinics.length > 0" class="categories-cards-stack">
          <div 
            v-for="clinic in filteredClinics" 
            :key="clinic.id" 
            class="entity-stack-card clinic-stack-card"
            @click="selectClinic(clinic.id)"
          >
            <div class="card-top">
              <div class="icon-box clinic">
                <img
                  v-if="getClinicIconSrc(clinic.icon)"
                  :src="getClinicIconSrc(clinic.icon)!"
                  :alt="getLocalizedName(clinic)"
                  class="clinic-svg-icon"
                />
                <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/>
                  <path d="M9 21v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>
                  <path d="M10 8h4"/>
                  <path d="M12 6v4"/>
                </svg>
              </div>
              <div class="entity-info">
                <h4>{{ getLocalizedName(clinic) }}</h4>
                <p v-if="getLocalizedDesc(clinic)" class="entity-desc">{{ getLocalizedDesc(clinic) }}</p>
              </div>
              <div class="card-arrow-wrap">
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'"></i>
              </div>
            </div>

            <div v-if="getClinicHoliday(clinic.id)" class="holiday-inline-banner is-compact">
              <i class="pi pi-calendar-times"></i>
              <div class="holiday-banner-info">
                <strong>{{ getClinicHoliday(clinic.id)?.message }}</strong>
                <small dir="ltr">{{ getClinicHoliday(clinic.id)?.start_date }} → {{ getClinicHoliday(clinic.id)?.end_date }}</small>
              </div>
            </div>

            <div class="card-footer">
              <span class="capacity-text">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="stethoscope-icon">
                  <path d="M4.5 3v5a6.5 6.5 0 0 0 13 0V3"/>
                  <path d="M3 3h3"/>
                  <path d="M16 3h3"/>
                  <path d="M11 14.5V18a3 3 0 0 0 6 0v-2"/>
                  <circle cx="17" cy="16" r="2"/>
                </svg>
                <span>{{ getClinicDoctorsCount(clinic) }} {{ t('Doctors') }}</span>
              </span>

              <div class="view-action-btn">
                <span>{{ t('View Doctors') }}</span>
                <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'"></i>
              </div>
            </div>
          </div>
        </div>

        <AppListSkeleton v-else-if="isClinicsLoading" :count="4" />

        <div v-else class="empty-catalog-state">
          <i :class="searchQuery ? 'pi pi-search' : 'pi pi-building'"></i>
          <h5>{{ searchQuery ? t('No clinics found matching your search') : t('No clinics available') }}</h5>
        </div>
      </div>

      <!-- 2. Doctors Drilldown View (When clinic chosen) -->
      <div v-else class="services-drilldown-view">
        <!-- Search Active Info Bar -->
        <div v-if="searchQuery" class="search-results-bar">
          <div class="results-meta">
            <i class="pi pi-search"></i>
            <span v-if="isDoctorsLoading">{{ t('Searching...') }}</span>
            <span v-else>{{ filteredDoctors.length }} {{ t('Doctors found') }}</span>
          </div>
          <button type="button" class="reset-search-btn" @click="searchQuery = ''">
            <i class="pi pi-times"></i>
            <span>{{ t('Clear search') }}</span>
          </button>
        </div>

        <!-- Clinics Filter Pills (Matching Admin Doctors Pills) -->
        <div class="categories-chips-scroll clinic-pills-bar">
          <button 
            type="button" 
            class="cat-chip" 
            :class="{ 'active': !selectedClinicId || selectedClinicId === 'all' }"
            @click="selectClinic('all')"
          >
            <span>{{ t('All') }} ({{ totalDoctorsCount || doctors.length }})</span>
          </button>

          <button 
            v-for="c in clinics" 
            :key="c.id" 
            type="button" 
            class="cat-chip" 
            :class="{ 'active': String(selectedClinicId) === String(c.id) }"
            @click="selectClinic(c.id)"
          >
            <span>{{ getLocalizedName(c) }}</span>
            <span v-if="getClinicDoctorsCount(c) !== undefined" class="chip-count">({{ getClinicDoctorsCount(c) }})</span>
          </button>
        </div>

        <!-- Doctors Virtual List -->
        <AppVirtualList
          :items="filteredDoctors"
          :has-more="doctorsHasMore"
          :loading="isDoctorsLoading"
          :page-size="10"
          @load-more="loadMoreDoctors"
        >
          <template #item="{ item: doc }">
            <div class="doctor-catalog-card">
              <div class="doc-card-header" :title="t('View Doctor Profile')" @click="openDoctorPreview(doc)">
                <div class="doc-avatar-group">
                  <div v-if="doc.avatar && !failedAvatars.has(doc.id)" class="doc-avatar-wrap clickable-doc-avatar">
                    <div v-if="!loadedAvatars.has(doc.id)" class="doc-avatar-shimmer"></div>
                    <img 
                      :src="resolveDoctorAvatar(doc.avatar)" 
                      :alt="doc.name" 
                      class="doc-avatar-img"
                      :class="{ 'is-loaded': loadedAvatars.has(doc.id) }"
                      @load="loadedAvatars.add(doc.id)"
                      @error="failedAvatars.add(doc.id)"
                    />
                  </div>
                  <div v-else class="doc-initial-avatar clickable-doc-avatar">
                    <span>{{ (doc.name || 'D').charAt(0).toUpperCase() }}</span>
                  </div>
                  <div class="doc-texts">
                    <h5>{{ doc.name }}</h5>
                    <div class="doc-sub-line">
                      <span v-if="getLocalizedName(doc.clinic)" class="doc-clinic-name">
                        <i class="pi pi-building"></i>
                        <span>{{ getLocalizedName(doc.clinic) }}</span>
                      </span>
                      <span v-if="getDoctorDisplayFee(doc)" class="doc-fee-inline">
                        <span class="dot-sep">•</span>
                        <span>{{ getDoctorDisplayFee(doc) }} {{ t('EGP') }}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div v-if="doc.rating" class="doc-rating-badge">
                  <span>⭐ {{ doc.rating }}</span>
                </div>
              </div>

              <div v-if="getDoctorHoliday(doc)" class="holiday-inline-banner is-compact">
                <i class="pi pi-calendar-times"></i>
                <div class="holiday-banner-info">
                  <strong>{{ getDoctorHoliday(doc)?.message }}</strong>
                  <small dir="ltr">{{ getDoctorHoliday(doc)?.start_date }} → {{ getDoctorHoliday(doc)?.end_date }}</small>
                </div>
              </div>

              <div class="doc-card-footer">
                <div class="doc-availability" :class="{ 'not-today': !doc.isAvailableToday }">
                  <i :class="doc.isAvailableToday ? 'pi pi-calendar-plus' : 'pi pi-calendar'"></i>
                  <span>{{ doc.availabilityText }}</span>
                </div>
                <button class="book-appointment-btn" @click.stop="bookDoctor(doc)">
                  {{ t('Book Slot') }}
                </button>
              </div>
            </div>
          </template>

          <template #empty>
            <div class="empty-catalog-state">
              <i class="pi pi-users"></i>
              <h5>{{ t('No doctors found') }}</h5>
            </div>
          </template>
        </AppVirtualList>
      </div>
    </div>

    <!-- Doctor Profile & Full Image Preview Modal -->
    <DoctorPreviewModal
      :is-open="isDoctorPreviewOpen"
      :doctor="selectedDoctorForPreview"
      @close="isDoctorPreviewOpen = false"
      @book="bookDoctor"
    />

    <!-- Examination Details Preview Modal -->
    <ExaminationPreviewModal
      :is-open="isExaminationPreviewOpen"
      :examination="selectedExaminationForPreview"
      @close="isExaminationPreviewOpen = false"
      @book="bookService"
    />

    <!-- Upload Prescription Request Modal -->
    <PrescriptionRequestModal v-model="isRxModalOpen" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useI18n } from '@shared/composables/useI18n';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useGlobalStore } from '@shared/stores/global';
import { useAuthStore } from '@shared/stores/auth';
import { getClinicIconSrc } from '@shared/constants/clinicIcons';
import { getExaminationCategoryIconSrc } from '@shared/constants/examinationCategoryIcons';
import AppVirtualList from '../common/AppVirtualList.vue';
import AppExamIcon from '../common/AppExamIcon.vue';
import AppListSkeleton from '../common/AppListSkeleton.vue';
import DoctorPreviewModal from '../doctor/DoctorPreviewModal.vue';
import ExaminationPreviewModal from './ExaminationPreviewModal.vue';
import PrescriptionRequestModal from '../PrescriptionRequestModal.vue';

const router = useRouter();
const route = useRoute();
const api = useUnityApi();
const { t, isRtl } = useI18n();
const bookingModal = useBookingModal();
const globalStore = useGlobalStore();
const authStore = useAuthStore();

// 2. Data (refs, reactive state)
const activeTab = ref<'services' | 'doctors'>((route.query.tab as string) === 'services' ? 'services' : 'doctors');
const searchQuery = ref('');
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

const clinics = ref<any[]>([]);
const selectedClinicId = ref<string | null>((route.query.clinic_id as string) || null);
const clinicsLoading = ref(false);

const services = ref<any[]>([]);
const servicesPage = ref(1);
const servicesHasMore = ref(false);
const servicesLoading = ref(false);

const categories = ref<any[]>([]);
const selectedCategoryId = ref<string | null>((route.query.category_id as string) || null);

const doctors = ref<any[]>([]);
const selectedConsultationType = ref<string>((route.query.type as string) || (route.query.consultation as string) || 'all');
const doctorsPage = ref(1);
const doctorsHasMore = ref(false);
const doctorsLoading = ref(false);
const totalDoctorsCount = ref(0);
const isDoctorPreviewOpen = ref(false);
const selectedDoctorForPreview = ref<any>(null);
const isExaminationPreviewOpen = ref(false);
const selectedExaminationForPreview = ref<any>(null);
const failedAvatars = ref(new Set<string | number>());
const loadedAvatars = ref(new Set<string | number>());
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
const isRxModalOpen = ref(false);

const openPrescriptionModal = () => {
  if (!authStore.isAuthenticated) {
    bookingModal.openQuickLogin();
    return;
  }
  isRxModalOpen.value = true;
};

// 3. Computed (computed properties)
const config = useRuntimeConfig();
const runtimeBaseUrl = computed(() => {
  return (config.public?.apiUrl || config.public?.API_URL || 'https://api.unity-clinics.cyou').replace(/\/+$/, '');
});

const resolveDoctorAvatar = (url?: string) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) return trimmed;
  const baseUrl = runtimeBaseUrl.value;
  if (trimmed.includes('localhost:4000')) {
    const path = trimmed.split('localhost:4000')[1];
    return `${baseUrl}${path}`;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${baseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};
const getLocalizedName = (item: any): string => {
  if (!item) return '';
  return isRtl.value
    ? (item.name_ar || item.name || item.name_en || '')
    : (item.name_en || item.name || item.name_ar || '');
};

const getLocalizedDesc = (item: any): string => {
  if (!item) return '';
  return isRtl.value
    ? (item.description_ar || item.description || item.description_en || '')
    : (item.description_en || item.description || item.description_ar || '');
};

const getCategoryIcon = (cat: any): string => {
  if (cat?.icon) return cat.icon;
  const name = ((cat?.name_ar || cat?.name || cat?.name_en || '') + '').toLowerCase();
  if (name.includes('دم') || name.includes('تحاليل') || name.includes('blood') || name.includes('lab')) return 'pi pi-chart-line';
  if (name.includes('جلد') || name.includes('derma') || name.includes('بشرة')) return 'pi pi-heart';
  if (name.includes('قلب') || name.includes('cardio')) return 'pi pi-heart-fill';
  if (name.includes('أشعة') || name.includes('x-ray') || name.includes('scan')) return 'pi pi-camera';
  if (name.includes('أسنان') || name.includes('dental')) return 'pi pi-shield';
  if (name.includes('أطفال') || name.includes('pediatric')) return 'pi pi-user';
  return 'pi pi-folder';
};

const activeClinicName = computed(() => {
  if (!selectedClinicId.value) return '';
  const c = clinics.value.find(cl => String(cl.id) === String(selectedClinicId.value));
  return c ? getLocalizedName(c) : '';
});

const getDoctorDisplayFee = (doc: any) => {
  if (!doc) return 0;
  const f = doc.doctor_fee;
  if (selectedConsultationType.value === 'home') {
    const h = Number(f?.home_consultation_fee ?? doc.home_consultation_fee);
    if (!isNaN(h) && h > 0) return h;
  }
  if (selectedConsultationType.value === 'online') {
    const o = Number(f?.online_consultation_fee ?? doc.online_consultation_fee);
    if (!isNaN(o) && o > 0) return o;
  }
  return Number(f?.clinic_consultation_fee ?? doc.consultation_fee) || 0;
};

const getClinicDoctorsCount = (clinic: any) => {
  if (clinic.doctors_count !== undefined && clinic.doctors_count !== null) {
    return clinic.doctors_count;
  }
  if (Array.isArray(clinic.doctors)) {
    return clinic.doctors.length;
  }
  return doctors.value.filter((d: any) => String(d.clinic_id || d.clinic?.id) === String(clinic.id)).length;
};

const allAvailableServices = computed(() => {
  return services.value;
});

const effectiveCategories = computed(() => {
  return categories.value;
});

const selectedCategory = computed(() => {
  if (!selectedCategoryId.value) return null;
  return effectiveCategories.value.find(c => String(c.id) === String(selectedCategoryId.value)) || null;
});

const selectedCategoryName = computed(() => {
  if (!selectedCategory.value) return '';
  return getLocalizedName(selectedCategory.value);
});

const getCategoryCount = (cat: any) => {
  if (Array.isArray(cat?.examinations) && cat.examinations.length > 0) return cat.examinations.length;
  if (typeof cat?.examinations_count === 'number') return cat.examinations_count;
  return services.value.filter((s: any) => String(s.category_id || s.examination_category_id || s.category?.id) === String(cat?.id)).length;
};

const filteredServices = computed(() => {
  let list = services.value;
  if (selectedCategoryId.value && selectedCategoryId.value !== 'all') {
    list = list.filter((s: any) => String(s.category_id || s.examination_category_id || s.category?.id) === String(selectedCategoryId.value));
  }
  return list;
});

const isDoctorsLoading = computed(() => {
  return doctorsLoading.value || globalStore.loading.includes('DOCTORS') || globalStore.loading.includes('doctors');
});

const isClinicsLoading = computed(() => {
  return clinicsLoading.value || globalStore.loading.includes('CLINICS') || globalStore.loading.includes('clinics');
});

const isServicesLoading = computed(() => {
  return servicesLoading.value || globalStore.loading.includes('SERVICES') || globalStore.loading.includes('services') || globalStore.loading.includes('EXAMINATION_CATEGORIES');
});

const filteredClinics = computed(() => {
  if (!searchQuery.value) return clinics.value;
  const q = searchQuery.value.toLowerCase().trim();
  return clinics.value.filter(c => {
    const name = (c.name || '').toLowerCase();
    const nameAr = (c.name_ar || '').toLowerCase();
    const nameEn = (c.name_en || '').toLowerCase();
    const descAr = (c.description_ar || '').toLowerCase();
    const descEn = (c.description_en || '').toLowerCase();
    return name.includes(q) || nameAr.includes(q) || nameEn.includes(q) || descAr.includes(q) || descEn.includes(q);
  });
});

const filteredCategories = computed(() => {
  if (!searchQuery.value) return effectiveCategories.value;
  const q = searchQuery.value.toLowerCase().trim();
  return effectiveCategories.value.filter(cat => {
    const name = (cat.name || '').toLowerCase();
    const nameAr = (cat.name_ar || '').toLowerCase();
    const nameEn = (cat.name_en || '').toLowerCase();
    const descAr = (cat.description_ar || '').toLowerCase();
    const descEn = (cat.description_en || '').toLowerCase();
    return name.includes(q) || nameAr.includes(q) || nameEn.includes(q) || descAr.includes(q) || descEn.includes(q);
  });
});

const isDoctorModeEnabled = (doc: any, mode: 'clinic' | 'home' | 'online') => {
  const f = doc?.doctor_fee || doc?.doctor?.doctor_fee;
  if (f) {
    return Boolean(
      f[`${mode}_consultation_status`] ||
      f[`${mode}_follow_up_status`] ||
      f[`${mode}_session_status`]
    );
  }
  if (mode === 'clinic') return Boolean(doc?.clinic_consultation_status ?? doc?.doctor?.clinic_consultation_status ?? true);
  if (mode === 'online') return Boolean(doc?.online_consultation_status || doc?.doctor?.online_consultation_status);
  return Boolean(doc?.home_consultation_status || doc?.doctor?.home_consultation_status);
};

const filteredDoctors = computed(() => {
  let list = doctors.value;
  if (selectedConsultationType.value === 'clinic') {
    list = list.filter(d => isDoctorModeEnabled(d, 'clinic'));
  } else if (selectedConsultationType.value === 'online') {
    list = list.filter(d => isDoctorModeEnabled(d, 'online'));
  } else if (selectedConsultationType.value === 'home') {
    list = list.filter(d => isDoctorModeEnabled(d, 'home'));
  }
  if (selectedClinicId.value && selectedClinicId.value !== 'all') {
    list = list.filter(d => String(d.clinic_id || d.clinic?.id) === String(selectedClinicId.value));
  }
  return [...list].sort((a, b) => {
    const offsetDiff = (a.availabilityOffset ?? 999) - (b.availabilityOffset ?? 999);
    if (offsetDiff !== 0) return offsetDiff;
    return (a.earliestStartMins ?? 9999) - (b.earliestStartMins ?? 9999);
  });
});

// 4. Methods (functions, handlers)
const hospitalHolidayBanner = computed(() => {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const h = activeHolidays.value.find(
    (item: any) => item.scope === 'hospital' && todayStr >= item.start_date && todayStr <= item.end_date
  );
  if (!h) return null;
  return {
    id: String(h.id || `${h.start_date}_${h.end_date}_${h.message_ar || h.message_en || ''}`),
    message: isRtl.value ? (h.message_ar || h.message_en) : (h.message_en || h.message_ar),
    start_date: h.start_date,
    end_date: h.end_date,
  };
});

const getClinicHoliday = (clinicId: string) => {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const h = activeHolidays.value.find(
    (item: any) => item.scope === 'clinic' && item.clinic_id === clinicId && todayStr >= item.start_date && todayStr <= item.end_date
  );
  if (!h) return null;
  return {
    id: String(h.id || `${h.start_date}_${h.end_date}_${h.message_ar || h.message_en || ''}`),
    message: isRtl.value ? (h.message_ar || h.message_en) : (h.message_en || h.message_ar),
    start_date: h.start_date,
    end_date: h.end_date,
  };
};

const getDoctorHoliday = (doc: any) => {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const docId = doc?.id;
  const clinicId = doc?.clinic_id || doc?.clinic?.id;
  const h =
    activeHolidays.value.find(
      (item: any) => item.scope === 'doctor' && item.doctor_id === docId && todayStr >= item.start_date && todayStr <= item.end_date
    ) ||
    (clinicId
      ? activeHolidays.value.find(
          (item: any) => item.scope === 'clinic' && item.clinic_id === clinicId && todayStr >= item.start_date && todayStr <= item.end_date
        )
      : null);
  if (!h) return null;
  return {
    id: String(h.id || `${h.start_date}_${h.end_date}_${h.message_ar || h.message_en || ''}`),
    message: isRtl.value ? (h.message_ar || h.message_en) : (h.message_en || h.message_ar),
    start_date: h.start_date,
    end_date: h.end_date,
  };
};

const selectConsultationType = (type: string) => {
  selectedConsultationType.value = type;
  router.replace({ query: { ...route.query, type: type === 'all' ? undefined : type } });
  CLINICS();
  DOCTORS(1);
};

const selectClinic = (clinicId: string | null) => {
  selectedClinicId.value = clinicId;
  searchQuery.value = '';
  router.replace({ query: { ...route.query, clinic_id: clinicId && clinicId !== 'all' ? clinicId : undefined } });
  DOCTORS(1);
};

const clearClinic = () => {
  selectedClinicId.value = null;
  searchQuery.value = '';
  router.replace({ query: { ...route.query, clinic_id: undefined } });
  DOCTORS(1);
};

const selectCategory = (categoryId: string | null) => {
  selectedCategoryId.value = categoryId;
  searchQuery.value = '';
  router.replace({ query: { ...route.query, category_id: categoryId && categoryId !== 'all' ? categoryId : undefined } });
  if (categoryId) {
    SERVICES(1);
  }
};

const clearCategory = () => {
  selectedCategoryId.value = null;
  searchQuery.value = '';
};

const CLINICS = async () => {
  try {
    clinicsLoading.value = true;
    const filter = selectedConsultationType.value && selectedConsultationType.value !== 'all'
      ? { type: selectedConsultationType.value }
      : undefined;
    const res = await api.apiRequest({
      service: 'CLINICS',
      filter,
      bypassCache: Boolean(filter),
    });
    if (res?.data && Array.isArray(res.data)) {
      clinics.value = res.data;
    }
  } catch (e) {
    clinics.value = [];
  } finally {
    clinicsLoading.value = false;
  }
};

const SERVICES = async (page = 1) => {
  try {
    servicesLoading.value = true;
    globalStore.setLoading(['SERVICES', true]);
    globalStore.setLoading(['services', true]);

    const filter: any = { page, limit: 10 };
    if (selectedCategoryId.value && selectedCategoryId.value !== 'all') {
      filter.category_id = selectedCategoryId.value;
    }
    const search = searchQuery.value.trim();
    if (search) {
      filter.search = search;
    }
    const res = await api.apiRequest({ 
      service: 'SERVICES',
      filter,
      bypassCache: !!search,
    });
    const raw = Array.isArray(res?.data) ? res.data : (res?.data?.items || []);
    if (page === 1) {
      services.value = raw;
    } else {
      services.value.push(...raw);
    }
    servicesPage.value = page;
    servicesHasMore.value = res?.pagination?.hasMore ?? res?.hasMore ?? (raw.length >= 10);
  } catch (e) {
    if (page === 1) services.value = [];
  } finally {
    servicesLoading.value = false;
    globalStore.setLoading(['SERVICES', false]);
    globalStore.setLoading(['services', false]);
  }
};

const loadMoreServices = () => {
  if (servicesHasMore.value && !servicesLoading.value) {
    SERVICES(servicesPage.value + 1);
  }
};

const timeToMinutes = (timeStr?: string): number => {
  if (!timeStr) return 0;
  const str = String(timeStr).trim().toUpperCase();
  const isPM = str.includes('PM');
  const isAM = str.includes('AM');
  const clean = str.replace(/[^0-9:]/g, '');
  const parts = clean.split(':');
  let h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  if (isPM && h < 12) h += 12;
  if (isAM && h === 12) h = 0;
  return h * 60 + m;
};

const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const getEarliestShiftStart = (shifts: any[]): number => {
  const times = shifts.map((s: any) => timeToMinutes(s.start_time)).filter((m: number) => m >= 0);
  return times.length > 0 ? Math.min(...times) : 9999;
};

const computeDoctorAvailability = (doctor: any): { text: string; isToday: boolean; offset: number; earliestStartMins: number } => {
  const isDoctorActive = doctor.status !== false && doctor.is_active !== false;
  if (!isDoctorActive) {
    return {
      text: t('Not available currently'),
      isToday: false,
      offset: 999,
      earliestStartMins: 9999,
    };
  }

  const activeType = selectedConsultationType.value === 'online'
    ? 'online'
    : (selectedConsultationType.value === 'home' ? 'home' : 'clinic');
  const rawSchedules = doctor.schedules;
  const schedules = Array.isArray(rawSchedules)
    ? rawSchedules.filter((s: any) => s.is_active !== false && (s.type || 'clinic') === activeType)
    : [];

  if (schedules.length === 0) {
    return {
      text: t('Not available currently'),
      isToday: false,
      offset: 999,
      earliestStartMins: 9999,
    };
  }

  const dayNamesMap: Record<string, string> = {
    sunday: t('Sunday'),
    monday: t('Monday'),
    tuesday: t('Tuesday'),
    wednesday: t('Wednesday'),
    thursday: t('Thursday'),
    friday: t('Friday'),
    saturday: t('Saturday'),
  };

  const schedulesByDay = new Map<string, any[]>();
  schedules.forEach((s: any) => {
    if (s.day_of_week) {
      const key = String(s.day_of_week).toLowerCase().trim();
      if (!schedulesByDay.has(key)) schedulesByDay.set(key, []);
      schedulesByDay.get(key)!.push(s);
    }
  });

  const now = new Date();
  const currentDayIndex = now.getDay();
  const todayKey = DAY_NAMES[currentDayIndex];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  if (schedulesByDay.has(todayKey)) {
    const todayShifts = schedulesByDay.get(todayKey)!;
    const activeTodayShifts = todayShifts.filter((s: any) => {
      const endMins = timeToMinutes(s.end_time);
      return endMins > 0 ? endMins > currentMinutes : false;
    });

    if (activeTodayShifts.length > 0) {
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      return {
        text: `${t('Earliest')}: ${t('Today')} - ${dd}/${mm}`,
        isToday: true,
        offset: 0,
        earliestStartMins: getEarliestShiftStart(activeTodayShifts),
      };
    }
  }

  for (let offset = 1; offset <= 7; offset++) {
    const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const nextIndex = checkDate.getDay();
    const nextKey = DAY_NAMES[nextIndex];
    if (schedulesByDay.has(nextKey)) {
      const dayShifts = schedulesByDay.get(nextKey) || [];
      const dd = String(checkDate.getDate()).padStart(2, '0');
      const mm = String(checkDate.getMonth() + 1).padStart(2, '0');
      if (offset === 1) {
        return {
          text: `${t('Earliest')}: ${t('Tomorrow')} - ${dd}/${mm}`,
          isToday: false,
          offset: 1,
          earliestStartMins: getEarliestShiftStart(dayShifts),
        };
      }
      const dayLabel = dayNamesMap[nextKey] || nextKey;
      return {
        text: `${t('Earliest')}: ${dayLabel} - ${dd}/${mm}`,
        isToday: false,
        offset,
        earliestStartMins: getEarliestShiftStart(dayShifts),
      };
    }
  }

  return {
    text: t('Not available currently'),
    isToday: false,
    offset: 999,
    earliestStartMins: 9999,
  };
};

const DOCTORS = async (page = 1) => {
  try {
    doctorsLoading.value = true;
    globalStore.setLoading(['DOCTORS', true]);
    globalStore.setLoading(['doctors', true]);

    const filter: any = { page, limit: 10 };
    if (selectedConsultationType.value && selectedConsultationType.value !== 'all') {
      filter.type = selectedConsultationType.value;
    }
    if (selectedClinicId.value && selectedClinicId.value !== 'all') {
      filter.clinic_id = selectedClinicId.value;
    }
    const search = searchQuery.value.trim();
    if (search) {
      filter.search = search;
    }

    const res = await api.apiRequest({ 
      service: 'DOCTORS',
      filter,
      bypassCache: !!search || selectedConsultationType.value !== 'all',
    });
    const raw = Array.isArray(res?.data) ? res.data : (res?.data?.items || []);

    let enriched = raw;
    const missingSchedules = raw.some((d: any) => !Array.isArray(d.schedules));
    if (missingSchedules) {
      enriched = await Promise.all(
        raw.map(async (doc: any) => {
          if (Array.isArray(doc.schedules)) return doc;
          try {
            const single = await api.apiRequest({ service: 'DOCTOR_BY_ID', filter: { id: doc.id } });
            return { ...doc, schedules: single?.data?.schedules || [] };
          } catch {
            return doc;
          }
        })
      );
    }

    const items = enriched.map((d: any) => {
      const avail = computeDoctorAvailability(d);
      const hasBackendOffset = typeof d.availability_offset === 'number';
      const backendText = isRtl.value ? d.availability_text_ar : d.availability_text_en;
      return {
        ...d,
        id: d.id,
        name: isRtl.value ? (d.name_ar || d.name || d.name_en) : (d.name_en || d.name || d.name_ar),
        clinic: d.clinic,
        clinic_id: d.clinic_id || d.clinic?.id,
        rating: d.rating || null,
        avatar: d.avatar || d.user?.avatar || '',
        consultation_fee: d.consultation_fee ?? 0,
        slot_duration: d.slot_duration || 15,
        description: d.description,
        description_ar: d.description_ar,
        description_en: d.description_en,
        schedules: d.schedules || [],
        isAvailableToday: hasBackendOffset ? Boolean(d.is_available_today) : avail.isToday,
        availabilityOffset: hasBackendOffset ? d.availability_offset : avail.offset,
        earliestStartMins: typeof d.earliest_start_mins === 'number' ? d.earliest_start_mins : avail.earliestStartMins,
        availabilityText: (hasBackendOffset && backendText) ? backendText : avail.text,
      };
    });

    if (page === 1) {
      doctors.value = items;
      totalDoctorsCount.value = res?.pagination?.total ?? res?.total ?? items.length;
    } else {
      doctors.value.push(...items);
    }
    doctorsPage.value = page;
    doctorsHasMore.value = res?.pagination?.hasMore ?? res?.hasMore ?? (items.length >= 10);
  } catch (e) {
    console.error('DOCTORS fetch error:', e);
    if (page === 1) doctors.value = [];
  } finally {
    doctorsLoading.value = false;
    globalStore.setLoading(['DOCTORS', false]);
    globalStore.setLoading(['doctors', false]);
  }
};

const loadMoreDoctors = () => {
  if (doctorsHasMore.value && !doctorsLoading.value) {
    DOCTORS(doctorsPage.value + 1);
  }
};

const handleSharedDeepLink = async () => {
  const sharedDoctorId = route.query.doctor_id as string | undefined;
  const sharedExamId = route.query.examination_id as string | undefined;
  const sharedPrescription = route.query.prescription as string | undefined;

  if (sharedPrescription === '1' || sharedPrescription === 'true') {
    activeTab.value = 'services';
    isRxModalOpen.value = true;
    return;
  }

  if (sharedDoctorId) {
    activeTab.value = 'doctors';
    try {
      const res = await api.apiRequest({
        service: 'DOCTOR_BY_ID',
        filter: { id: sharedDoctorId },
      });
      const d = res?.data;
      if (res?.status && d) {
        const avail = computeDoctorAvailability(d);
        const normalizedDoctor = {
          ...d,
          id: d.id,
          name: isRtl.value ? (d.name_ar || d.name || d.name_en) : (d.name_en || d.name || d.name_ar),
          clinic: d.clinic,
          clinic_id: d.clinic_id || d.clinic?.id,
          rating: d.rating || null,
          avatar: d.avatar || d.user?.avatar || '',
          consultation_fee: d.doctor_fee?.clinic_consultation_fee ?? d.consultation_fee ?? 0,
          slot_duration: d.slot_duration || 15,
          schedules: d.schedules || [],
          isAvailableToday: avail.isToday,
          availabilityOffset: avail.offset,
          earliestStartMins: avail.earliestStartMins,
          availabilityText: avail.text,
        };
        if (!selectedClinicId.value && normalizedDoctor.clinic_id) {
          selectedClinicId.value = String(normalizedDoctor.clinic_id);
          DOCTORS(1);
        }
        openDoctorPreview(normalizedDoctor);
      }
    } catch (e) {
      console.error('Shared doctor deep-link error:', e);
    }
    return;
  }

  if (sharedExamId) {
    activeTab.value = 'services';
    try {
      const res = await api.apiRequest({
        service: 'EXAMINATION_BY_ID',
        filter: { id: sharedExamId },
      });
      const exam = res?.data;
      if (res?.status && exam) {
        const catId = exam.category_id || exam.examination_category?.id;
        if (!selectedCategoryId.value && catId) {
          selectedCategoryId.value = String(catId);
          SERVICES(1);
        }
        openExaminationPreview(exam);
      }
    } catch (e) {
      console.error('Shared examination deep-link error:', e);
    }
  }
};

const openExaminationPreview = (examination: any) => {
  selectedExaminationForPreview.value = examination;
  isExaminationPreviewOpen.value = true;
};

const bookService = (service: any) => {
  bookingModal.openBookingFlow({
    service,
    doctor: null,
    type: 'examination' as any,
  });
};

const bookDoctor = (doctor: any) => {
  bookingModal.openBookingFlow({ 
    doctor, 
    type: 'consultation',
    consultationType: selectedConsultationType.value === 'online' ? 'online' : (selectedConsultationType.value === 'home' ? 'home' : 'clinic')
  });
};

const openDoctorPreview = (doctor: any) => {
  selectedDoctorForPreview.value = doctor;
  isDoctorPreviewOpen.value = true;
};

const EXAMINATION_CATEGORIES = async () => {
  try {
    const res = await api.apiRequest({ service: 'EXAMINATION_CATEGORIES' });
    if (res?.data && Array.isArray(res.data)) {
      categories.value = res.data;
    }
  } catch (_) {
    categories.value = [];
  }
};

// 5. Watches (watch, watchEffect)
watch(() => route.query.tab, (newTab) => {
  if (newTab === 'doctors' || newTab === 'services') {
    activeTab.value = newTab;
    if (newTab === 'doctors') {
      if (clinics.value.length === 0) {
        CLINICS();
      }
      if (selectedClinicId.value && doctors.value.length === 0) {
        DOCTORS(1);
      }
    } else if (newTab === 'services') {
      if (categories.value.length === 0) {
        EXAMINATION_CATEGORIES();
      }
      if (selectedCategoryId.value && services.value.length === 0) {
        SERVICES(1);
      }
    }
  }
});

watch(() => [route.query.type, route.query.consultation], ([newType, newConsultation]) => {
  const target = (newType as string) || (newConsultation as string);
  if (target && typeof target === 'string') {
    selectedConsultationType.value = target;
  }
}, { immediate: true });

watch(() => route.query.clinic_id, (newClinicId) => {
  selectedClinicId.value = (newClinicId as string) || null;
});

watch(() => route.query.category_id, (newCategoryId) => {
  selectedCategoryId.value = (newCategoryId as string) || null;
});

watch(searchQuery, () => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }

  // 1. Doctors Tab Drilldown (When viewing doctors in a clinic)
  if (activeTab.value === 'doctors' && selectedClinicId.value) {
    globalStore.setLoading(['DOCTORS', true]);
    globalStore.setLoading(['doctors', true]);
    doctorsLoading.value = true;

    searchDebounceTimer = setTimeout(() => {
      DOCTORS(1);
    }, 500);
  }

  // 2. Services Tab (Search inside selected category OR across all examinations from categories view)
  if (activeTab.value === 'services') {
    if (selectedCategoryId.value) {
      globalStore.setLoading(['SERVICES', true]);
      globalStore.setLoading(['services', true]);
      servicesLoading.value = true;

      searchDebounceTimer = setTimeout(() => {
        SERVICES(1);
      }, 500);
    } else if (searchQuery.value.trim()) {
      globalStore.setLoading(['SERVICES', true]);
      globalStore.setLoading(['services', true]);
      servicesLoading.value = true;

      searchDebounceTimer = setTimeout(() => {
        SERVICES(1);
      }, 500);
    } else {
      services.value = [];
      servicesHasMore.value = false;
      servicesLoading.value = false;
      globalStore.setLoading(['SERVICES', false]);
      globalStore.setLoading(['services', false]);
    }
  }
});

watch(() => [route.query.doctor_id, route.query.examination_id, route.query.prescription], ([newDocId, newExamId, newRx], [oldDocId, oldExamId, oldRx]) => {
  if ((newDocId && newDocId !== oldDocId) || (newExamId && newExamId !== oldExamId) || (newRx && newRx !== oldRx)) {
    handleSharedDeepLink();
  }
});

// 6. Hooks (onMounted, onUnmounted, etc.)
const CLIENT_ACTIVE_HOLIDAYS = async () => {
  try {
    const res = await api.apiRequest({ service: 'CLIENT_ACTIVE_HOLIDAYS' });
    if (res?.status && Array.isArray(res.data)) {
      activeHolidays.value = res.data;
    }
  } catch (_) {}
};

onMounted(() => {
  CLIENT_ACTIVE_HOLIDAYS();
  if (activeTab.value === 'doctors') {
    CLINICS();
    if (selectedClinicId.value) {
      DOCTORS(1);
    }
  } else if (activeTab.value === 'services') {
    EXAMINATION_CATEGORIES();
    if (selectedCategoryId.value) {
      SERVICES(1);
    }
  }
  if (route.query.doctor_id || route.query.examination_id || route.query.prescription) {
    handleSharedDeepLink();
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.catalog-container {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .holiday-inline-banner {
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

    &.is-compact {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      text-align: start;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(245, 158, 11, 0.06);
      border-color: rgba(245, 158, 11, 0.18);
      margin-top: 8px;
      margin-bottom: 0;

      > i {
        font-size: 0.9rem;
      }

      .holiday-banner-info {
        align-items: flex-start;
        gap: 2px;

        strong {
          font-size: 0.74rem;
          font-weight: 600;
          line-height: 1.35;
        }

        small {
          font-size: 0.66rem;
        }
      }
    }

    .holiday-icon-pill {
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

      i {
        font-size: 1rem;
      }
    }

    > i {
      font-size: 1rem;
      color: #d97706;
      flex-shrink: 0;
    }

    .holiday-banner-info {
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

  .prescription-cta-card {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 16px;
    background: var(--unity-primary-light);
    border: 1.5px solid var(--unity-primary-tint);
    text-align: start;
    cursor: pointer;
    margin-bottom: 12px;

    .cta-icon-box {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: var(--unity-primary);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.15rem;
      flex-shrink: 0;
    }

    .cta-text {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;

      strong {
        font-size: 0.88rem;
        font-weight: 800;
        color: var(--unity-primary-dark, var(--unity-primary));
      }

      small {
        font-size: 0.74rem;
        color: var(--unity-text-muted);
      }
    }

    .cta-arrow {
      color: var(--unity-primary);
      font-size: 0.85rem;
    }
  }
}

.search-box {
  .clear-search-btn {
    position: absolute;
    inset-inline-end: 12px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #f1f5f9;
    border: 1.5px solid transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    cursor: pointer;

    i {
      position: static !important;
      font-size: 0.7rem !important;
      color: inherit !important;
    }
  }
  position: relative;
  display: flex;
  align-items: center;

  i {
    position: absolute;
    inset-inline-start: 14px;
    color: var(--unity-text-dim);
    font-size: 0.95rem;
    pointer-events: none;
  }

  input {
    width: 100%;
    padding-inline-start: 42px;
    padding-inline-end: 14px;
    padding-block: 12px;
    border-radius: 14px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-surface);
    color: var(--unity-text-main);
    font-size: 0.84rem;
    outline: none;
    transition: all 0.2s;

    &:focus {
      border-color: var(--unity-primary);
      box-shadow: 0 0 0 3px rgba(var(--unity-primary-rgb), 0.12);
    }
  }
}

// Categories Chips Bar
.categories-chips-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }

  .cat-chip {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 34px;
    padding: 0 14px;
    border-radius: 9999px;
    border: 1px solid var(--unity-border);
    background: var(--unity-surface);
    color: var(--unity-text-muted);
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

    .chip-count {
      font-size: 0.72rem;
      opacity: 0.88;
    }

    i {
      font-size: 0.85rem;
    }

    &:hover {
      border-color: var(--unity-primary);
      color: var(--unity-primary);
    }

    &.active {
      background: var(--unity-primary);
      border-color: var(--unity-primary);
      color: #ffffff;
      font-weight: 700;
      box-shadow: 0 2px 8px rgba(var(--unity-primary-rgb), 0.22);

      .chip-count {
        color: #ffffff;
      }
    }
  }
}

.tab-content-area {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

// Categories Selection View & Grid
.categories-selection-view {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

// Entity Vertical Cards Stack (Categories & Clinics - Exactly matching Admin card design)
.categories-cards-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.entity-stack-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: var(--unity-primary);
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.08);

    .view-action-btn {
      opacity: 0.9;
    }

    .card-arrow-wrap {
      color: var(--unity-primary);
    }
  }

  &:active {
    transform: scale(0.99);
  }

  .card-top {
    display: flex;
    align-items: center;
    gap: 12px;

    .icon-box {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;

      i {
        font-size: 1.2rem;
      }

      img.clinic-svg-icon {
        width: 22px;
        height: 22px;
        object-fit: contain;
      }

      &.category {
        background: var(--unity-primary-light);
        color: var(--unity-primary);
        border: 1px solid var(--unity-primary-tint);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-accent-rgb), 0.14);
          border-color: rgba(var(--unity-accent-rgb), 0.28);
          color: var(--unity-accent-light);
        }
      }

      &.clinic {
        background: var(--unity-primary-light);
        color: var(--unity-primary);
        border: 1px solid var(--unity-primary-tint);

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-accent-rgb), 0.14);
          border-color: rgba(var(--unity-accent-rgb), 0.28);
          color: var(--unity-accent-light);
        }

        svg {
          width: 22px;
          height: 22px;
          color: var(--unity-primary);

          :global([data-theme='dark']) &,
          :global(html.dark) & {
            color: var(--unity-accent-light);
          }
        }
      }
    }

    .entity-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3px;
      text-align: start;

      h4 {
        font-size: 0.96rem;
        font-weight: 700;
        color: var(--unity-text-main);
        margin: 0;
      }

      .entity-desc {
        font-size: 0.78rem;
        color: var(--unity-text-dim);
        margin: 0;
        line-height: 1.35;
      }
    }

    .card-arrow-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--unity-text-dim);
      font-size: 0.82rem;
      flex-shrink: 0;
      transition: color 0.2s ease, transform 0.2s ease;
    }
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid var(--unity-border);
    padding-top: 10px;

    .capacity-text {
      font-size: 0.76rem;
      color: var(--unity-text-muted);
      display: inline-flex;
      align-items: center;
      gap: 6px;

      svg,
      i {
        color: var(--unity-primary);
        flex-shrink: 0;
      }
    }

    .view-action-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--unity-primary);
      transition: all 0.2s ease;

      i {
        font-size: 0.70rem;
      }
    }
  }
}

.services-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 2px;
  gap: 8px;

  .section-title-wrap {
    h4 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--unity-text-main);
    }
    p {
      margin: 2px 0 0;
      font-size: 0.76rem;
      color: var(--unity-text-dim);
    }
  }

  .head-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;

    .clear-filter-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 8px;
      border: 1px solid var(--unity-border);
      background: var(--unity-surface);
      color: var(--unity-text-dim);
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        border-color: #ef4444;
        color: #ef4444;
      }
    }

    .services-count-pill {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 9999px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
    }
  }
}

.categories-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 2px;

  .section-title-wrap {
    h4 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--unity-text-main);
    }
    p {
      margin: 2px 0 0;
      font-size: 0.78rem;
      color: var(--unity-text-dim);
    }
  }

  .categories-count-badge {
    font-size: 0.72rem;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 9999px;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
  }
}

.categories-selection-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;

  @media (max-width: 360px) {
    grid-template-columns: 1fr;
  }
}

.category-selection-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: var(--unity-primary);
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(var(--unity-primary-rgb), 0.08);
  }

  &:active {
    transform: scale(0.98);
  }

  .cat-icon-bubble {
    width: 44px;
    height: 44px;
    border-radius: 13px;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.15rem;
    flex-shrink: 0;
    transition: all 0.2s;
  }

  .cat-card-info {
    flex: 1;
    min-width: 0;

    .cat-name {
      margin: 0;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--unity-text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .cat-count-sub {
      display: block;
      font-size: 0.74rem;
      font-weight: 500;
      color: var(--unity-text-dim);
      margin-top: 2px;
    }
  }

  .cat-card-arrow {
    color: var(--unity-text-dim);
    font-size: 0.75rem;
    transition: transform 0.2s;
  }

  &:hover .cat-card-arrow {
    color: var(--unity-primary);
  }
}

.services-drilldown-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-active-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 14px;
  gap: 10px;

  .back-to-cats-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 10px;
    border: 1.5px solid var(--unity-primary);
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;

    i {
      font-size: 0.75rem;
    }

    &:hover {
      background: var(--unity-primary);
      color: #fff;
    }
  }

  .active-cat-meta {
    display: flex;
    align-items: center;
    gap: 8px;

    h4 {
      margin: 0;
      font-size: 0.88rem;
      font-weight: 800;
      color: var(--unity-text-main);
    }

    .cat-badge-count {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 9999px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
    }
  }
}

.search-results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 14px;

  .results-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--unity-text-main);

    i {
      color: var(--unity-primary);
      font-size: 0.85rem;
    }
  }

  .reset-search-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: none;
    background: none;
    color: var(--unity-text-dim);
    font-size: 0.76rem;
    cursor: pointer;

    &:hover {
      color: #ef4444;
    }
  }
}

.selected-clinic-flow {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

// Clinic Tabs Bar
.clinic-tabs-nav {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }

  .clinic-tab-chip {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 14px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-surface);
    color: var(--unity-text-muted);
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;

    i {
      font-size: 0.85rem;
      color: var(--unity-text-dim);
    }

    &.btn-back-chip {
      background: var(--unity-primary-light);
      border-color: var(--unity-primary);
      color: var(--unity-primary);

      i {
        color: var(--unity-primary);
      }
    }

    .count-bubble {
      font-size: 0.65rem;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
      padding: 1px 6px;
      border-radius: 8px;
      font-weight: 800;
    }

    &.active {
      background: var(--unity-primary-dark);
      border-color: var(--unity-primary-dark);
      color: #fff;

      i {
        color: #fff;
      }

      .count-bubble {
        background: rgba(255, 255, 255, 0.25);
        color: #fff;
      }
    }
  }
}

// Clinics Overview Block (Cards when 'all' is chosen)
.clinics-overview-block {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .block-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;

    .title-wrap {
      display: flex;
      align-items: center;
      gap: 6px;

      i {
        color: var(--unity-primary);
        font-size: 0.95rem;
      }

      h5 {
        font-size: 0.92rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }
    }

    .sub-hint {
      font-size: 0.7rem;
      color: var(--unity-text-dim);
    }
  }

  .clinics-cards-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;

    .clinic-card-item {
      background: var(--unity-surface);
      border: 1.5px solid var(--unity-border);
      border-radius: 18px;
      padding: 14px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      transition: all 0.2s;
      box-shadow: var(--unity-shadow-subtle);

      &:hover {
        border-color: var(--unity-primary);
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(var(--unity-primary-rgb), 0.12);
      }

      .card-icon-row {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .clinic-icon-box {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
        }

        .doc-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.68rem;
          color: var(--unity-text-muted);
          background: var(--unity-bg);
          padding: 3px 8px;
          border-radius: 8px;
          font-weight: 700;

          i {
            font-size: 0.65rem;
            color: var(--unity-primary);
          }
        }
      }

      .clinic-title {
        font-size: 0.88rem;
        font-weight: 700;
        color: var(--unity-text-main);
        line-height: 1.3;
      }

      .card-action-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--unity-primary);
        border-top: 1px solid var(--unity-border-light);
        padding-top: 8px;
      }
    }
  }

  .all-docs-subhead {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;

    i {
      color: var(--unity-primary);
      font-size: 0.95rem;
    }

    h5 {
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--unity-text-main);
    }
  }
}

// Active Clinic Filter Bar
.active-clinic-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--unity-primary-light);
  border: 1px solid var(--unity-primary-tint);
  border-radius: 14px;
  padding: 10px 14px;

  .filter-info {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.78rem;
    color: var(--unity-primary-hover);

    i {
      color: var(--unity-primary);
    }

    strong {
      font-weight: 800;
    }
  }

  .btn-clear-clinic {
    background: #fff;
    border: 1px solid var(--unity-primary-border);
    color: var(--unity-primary);
    font-size: 0.72rem;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: all 0.2s;

    &:hover {
      background: #f0fdf4;
    }
  }
}

// Doctor Catalog Card (matches the sleek home top doctors card)
.doctor-catalog-card {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--unity-shadow-subtle);
  transition: all 0.2s ease;

  .doc-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      opacity: 0.94;

      .clickable-doc-avatar {
        transform: scale(1.05);
      }
    }

    .doc-rating-badge {
      background: var(--unity-primary-light);
      color: var(--unity-primary);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 10px;
    }

    .doc-avatar-group {
      display: flex;
      align-items: center;
      gap: 12px;

      .doc-texts {
        text-align: start;

        h5 {
          font-size: 0.94rem;
          font-weight: 700;
          color: var(--unity-text-main);
          margin: 0;
        }

        .doc-sub-line {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
          flex-wrap: wrap;

          .doc-clinic-name {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 0.68rem;
            color: var(--unity-text-dim);

            i {
              font-size: 0.7rem;
            }
          }

          .doc-fee-inline {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 0.68rem;
            font-weight: 600;
            color: var(--unity-primary);

            .dot-sep {
              color: var(--unity-border-dark);
            }
          }
        }
      }

      .doc-avatar-wrap, img, .doc-initial-avatar {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        object-fit: cover;
        flex-shrink: 0;
        transition: transform 0.2s ease;
      }

      .doc-avatar-wrap {
        position: relative;
        overflow: hidden;
        background: var(--unity-surface-soft);

        .doc-avatar-shimmer {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: linear-gradient(
            110deg,
            rgba(var(--unity-primary-rgb), 0.08) 25%,
            rgba(var(--unity-primary-rgb), 0.18) 50%,
            rgba(var(--unity-primary-rgb), 0.08) 75%
          );
          background-size: 200% 100%;
          animation: docAvatarShimmer 1.3s ease-in-out infinite;
        }

        .doc-avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          opacity: 0;
          transition: opacity 0.28s ease;

          &.is-loaded {
            opacity: 1;
          }
        }
      }

      .doc-initial-avatar {
        background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-primary-hover) 100%);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.3rem;
        font-weight: 700;
      }
    }
  }

  .doc-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid var(--unity-border-light);
    padding-top: 12px;

    .doc-availability {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.68rem;
      color: var(--unity-primary);
      font-weight: 700;

      i {
        font-size: 0.76rem;
        color: var(--unity-primary);
      }

      &.not-today {
        color: var(--unity-text-muted);
        font-weight: 600;

        i {
          color: var(--unity-text-dim);
        }
      }
    }

    .book-appointment-btn {
      background: var(--unity-primary);
      color: #fff;
      border: none;
      padding: 8px 18px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(var(--unity-primary-rgb), 0.2);
      transition: all 0.2s;

      &:hover {
        background: var(--unity-primary-dark);
        transform: translateY(-1px);
      }
    }
  }
}

// Service Item Card
.service-item-card {
  background: var(--unity-surface);
  border: 1.5px solid var(--unity-border);
  border-radius: 20px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--unity-shadow-subtle);

  .service-main-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    width: 100%;
    cursor: pointer;

    .card-side-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .card-details {
      flex: 1;
      min-width: 0;

      .details-top {
        display: flex;
        align-items: center;
        justify-content: space-between;

        h5 {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--unity-text-main);
        }

        .price-tag {
          font-size: 0.9rem;
          font-weight: 800;
          color: var(--unity-primary);
          flex-shrink: 0;

          &.price-tbd {
            font-size: 0.64rem;
            font-weight: 600;
            color: var(--unity-text-muted);
            background: var(--unity-bg);
            border: 1px solid var(--unity-border);
            padding: 1.5px 6px;
            border-radius: 6px;
            line-height: 1.3;
          }
        }
      }

      .service-cat-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 0.70rem;
        font-weight: 700;
        color: var(--unity-primary);
        background: var(--unity-primary-light);
        padding: 2px 7px;
        border-radius: 6px;
        width: fit-content;
        margin-top: 3px;
        margin-bottom: 2px;
      }

      p {
        font-size: 0.76rem;
        color: var(--unity-text-muted);
        margin-top: 4px;
        line-height: 1.4;
      }

      .card-meta {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 8px;
        font-size: 0.7rem;
        color: var(--unity-text-dim);

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }

  .book-service-btn {
    width: 100%;
    height: 42px;
    padding: 0 16px;
    border-radius: 12px;
    background: var(--unity-bg);
    border: 1.5px solid var(--unity-border);
    color: var(--unity-text-main);
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.2s;

    &:hover {
      background: var(--unity-primary-dark);
      color: #fff;
      border-color: var(--unity-primary-dark);
    }
  }
}

.empty-catalog-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
  gap: 12px;
  text-align: center;
  color: var(--unity-text-muted);

  i {
    font-size: 2.2rem;
    color: var(--unity-text-dim);
  }

  h5 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 700;
  }
}

.doc-initial-badge {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-primary-hover) 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  font-weight: 800;
  flex-shrink: 0;
}

@keyframes docAvatarShimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
