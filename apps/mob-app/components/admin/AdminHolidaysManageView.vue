<template>
  <div class="admin-holidays-manage-view">
    <AdminHolidaysHeader
      :active-scope="activeScope"
      :counts="scopeCounts"
      @search="onSearch"
      @filter-scope="onFilterScope"
      @new-holiday="openCreateModal"
    />

    <AdminHolidaysList
      :holidays="holidays"
      :has-more="holidaysHasMore"
      :loading="holidaysLoading"
      @edit="openEditModal"
      @toggle="onToggleHoliday"
      @delete="onDeleteHoliday"
      @load-more="loadMoreHolidays"
      @reset="resetFilters"
    />

    <AdminHolidayModal
      :is-open="isModalOpen"
      :holiday="selectedHoliday"
      :saving="savingHoliday"
      @close="isModalOpen = false"
      @save="handleSaveHoliday"
    />

    <div class="page-bottom-spacer" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, onMounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useAppToast } from '@shared/composables/useAppToast';
import AdminHolidaysHeader from './AdminHolidaysHeader.vue';
import AdminHolidaysList from './AdminHolidaysList.vue';
import AdminHolidayModal from './AdminHolidayModal.vue';

const { t } = useI18n();
const api = useUnityApi();
const toast = useAppToast();

// 2. Data (refs, reactive state)
const searchQuery = ref('');
const activeScope = ref('all');
const holidays = ref<any[]>([]);
const holidaysPage = ref(1);
const holidaysHasMore = ref(false);
const holidaysLoading = ref(false);
const scopeCounts = ref({
  all: 0,
  hospital: 0,
  clinic: 0,
  doctor: 0,
});

const isModalOpen = ref(false);
const selectedHoliday = ref<any>(null);
const savingHoliday = ref(false);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const ADMIN_HOLIDAYS = async (append = false) => {
  try {
    holidaysLoading.value = true;
    const targetPage = append ? holidaysPage.value + 1 : 1;
    const res = await api.apiRequest({
      service: 'ADMIN_HOLIDAYS',
      filter: {
        page: targetPage,
        limit: 10,
        scope: activeScope.value,
        ...(searchQuery.value ? { search: searchQuery.value } : {}),
      },
    });

    if (res?.status && res?.data) {
      const list = Array.isArray(res.data.holidays) ? res.data.holidays : [];
      holidays.value = append ? [...holidays.value, ...list] : list;
      holidaysPage.value = res.data.pagination?.page || targetPage;
      holidaysHasMore.value = Boolean(res.data.pagination?.hasMore);
      if (res.data.counts) {
        scopeCounts.value = res.data.counts;
      }
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to load holidays'));
  } finally {
    holidaysLoading.value = false;
  }
};

const onSearch = (q: string) => {
  searchQuery.value = q;
  ADMIN_HOLIDAYS(false);
};

const onFilterScope = (scope: string) => {
  activeScope.value = scope;
  ADMIN_HOLIDAYS(false);
};

const loadMoreHolidays = () => {
  if (holidaysHasMore.value && !holidaysLoading.value) {
    ADMIN_HOLIDAYS(true);
  }
};

const resetFilters = () => {
  searchQuery.value = '';
  activeScope.value = 'all';
  ADMIN_HOLIDAYS(false);
};

const openCreateModal = () => {
  selectedHoliday.value = null;
  isModalOpen.value = true;
};

const openEditModal = (holiday: any) => {
  selectedHoliday.value = holiday;
  isModalOpen.value = true;
};

const handleSaveHoliday = async (payload: any) => {
  try {
    savingHoliday.value = true;
    const serviceName = payload.id ? 'ADMIN_UPDATE_HOLIDAY' : 'ADMIN_CREATE_HOLIDAY';
    const res = await api.apiRequest({
      service: serviceName,
      payload,
    });

    if (res?.status) {
      const conflicts = res?.data?.conflicting_appointments_count || 0;
      if (conflicts > 0) {
        toast.info(`${t('Holiday saved. Conflicting appointments count')}: ${conflicts}`);
      } else {
        toast.success(t('Holiday saved successfully'));
      }
      isModalOpen.value = false;
      await ADMIN_HOLIDAYS(false);
    } else {
      toast.error(res?.message || t('Failed to save holiday'));
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to save holiday'));
  } finally {
    savingHoliday.value = false;
  }
};

const onToggleHoliday = async (holiday: any) => {
  if (!holiday?.id) return;
  try {
    const res = await api.apiRequest({
      service: 'ADMIN_TOGGLE_HOLIDAY',
      payload: { id: holiday.id },
    });
    if (res?.status) {
      toast.success(t('Holiday status updated'));
      await ADMIN_HOLIDAYS(false);
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to update holiday'));
  }
};

const onDeleteHoliday = async (holiday: any) => {
  if (!holiday?.id) return;
  try {
    const res = await api.apiRequest({
      service: 'ADMIN_DELETE_HOLIDAY',
      payload: { id: holiday.id },
    });
    if (res?.status) {
      toast.success(t('Holiday deleted successfully'));
      await ADMIN_HOLIDAYS(false);
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to delete holiday'));
  }
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  ADMIN_HOLIDAYS(false);
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-holidays-manage-view {
  padding: 14px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  .page-bottom-spacer {
    height: 90px;
  }
}
</style>
