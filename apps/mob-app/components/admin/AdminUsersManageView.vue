<template>
  <div class="admin-users-manage-view">
    <AdminUsersHeader
      :active-role="activeRole"
      :counts="roleCounts"
      @search="onSearch"
      @filter-role="onFilterRole"
    />

    <AdminUsersList
      :users="users"
      :has-more="usersHasMore"
      :loading="usersLoading"
      :admin-count="roleCounts.admin"
      @change-role="openRoleModal"
      @load-more="loadMoreUsers"
      @reset="resetFilters"
    />

    <AdminUserRoleModal
      :is-open="isRoleModalOpen"
      :user="selectedUser"
      :loading="updatingRole"
      @close="isRoleModalOpen = false"
      @save="handleSaveRole"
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
import AdminUsersHeader from './AdminUsersHeader.vue';
import AdminUsersList from './AdminUsersList.vue';
import AdminUserRoleModal from './AdminUserRoleModal.vue';

const { t } = useI18n();
const api = useUnityApi();
const toast = useAppToast();

// 2. Data (refs, reactive state)
const searchQuery = ref('');
const activeRole = ref('all');
const users = ref<any[]>([]);
const usersPage = ref(1);
const usersHasMore = ref(false);
const usersLoading = ref(false);
const roleCounts = ref({
  all: 0,
  admin: 0,
  receptionist: 0,
  doctor: 0,
  patient: 0,
});

const isRoleModalOpen = ref(false);
const selectedUser = ref<any>(null);
const updatingRole = ref(false);

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const ADMIN_USERS = async (append = false) => {
  try {
    usersLoading.value = true;
    const targetPage = append ? usersPage.value + 1 : 1;
    const res = await api.apiRequest({
      service: 'ADMIN_USERS',
      filter: {
        page: targetPage,
        limit: 10,
        role: activeRole.value,
        ...(searchQuery.value ? { search: searchQuery.value } : {}),
      },
    });

    if (res?.status && res?.data) {
      const list = Array.isArray(res.data.users) ? res.data.users : [];
      users.value = append ? [...users.value, ...list] : list;
      usersPage.value = res.data.pagination?.page || targetPage;
      usersHasMore.value = Boolean(res.data.pagination?.hasMore);
      if (res.data.counts) {
        roleCounts.value = res.data.counts;
      }
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to load users'));
  } finally {
    usersLoading.value = false;
  }
};

const onSearch = (q: string) => {
  searchQuery.value = q;
  ADMIN_USERS(false);
};

const onFilterRole = (role: string) => {
  activeRole.value = role;
  ADMIN_USERS(false);
};

const loadMoreUsers = () => {
  if (usersHasMore.value && !usersLoading.value) {
    ADMIN_USERS(true);
  }
};

const resetFilters = () => {
  searchQuery.value = '';
  activeRole.value = 'all';
  ADMIN_USERS(false);
};

const openRoleModal = (user: any) => {
  if (user?.role === 'admin' && roleCounts.value.admin <= 1) {
    toast.error(t('At least one administrator must remain in the system'));
    return;
  }
  selectedUser.value = user;
  isRoleModalOpen.value = true;
};

const handleSaveRole = async (newRole: 'admin' | 'receptionist' | 'patient') => {
  if (!selectedUser.value?.id) return;
  try {
    updatingRole.value = true;
    const res = await api.apiRequest({
      service: 'ADMIN_UPDATE_USER_ROLE',
      payload: {
        id: selectedUser.value.id,
        role: newRole,
      },
    });

    if (res?.status) {
      toast.success(t('User role updated successfully'));
      isRoleModalOpen.value = false;
      await ADMIN_USERS(false);
    } else {
      toast.error(res?.message || t('Failed to update user role'));
    }
  } catch (err: any) {
    toast.error(err?.message || t('Failed to update user role'));
  } finally {
    updatingRole.value = false;
  }
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  ADMIN_USERS(false);
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-users-manage-view {
  padding: 14px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  .page-bottom-spacer {
    height: 90px;
  }
}
</style>
