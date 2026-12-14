<template>
  <div class="admin-users-header">
    <AdminTopHeader
      :title="t('Users')"
      icon="pi pi-users"
    />

    <!-- Search Input Bar -->
    <div class="search-input-box">
      <i class="pi pi-search search-icon"></i>
      <input
        v-model="searchQuery"
        type="text"
        :placeholder="t('Search by name or phone...')"
        autocomplete="off"
        autocorrect="off"
        data-lpignore="true"
        data-1p-ignore="true"
        data-bwignore="true"
        @input="onSearchInput"
      />
      <button v-if="searchQuery" type="button" class="clear-search-btn" @click="clearSearch">
        <i class="pi pi-times"></i>
      </button>
    </div>

    <!-- Role Filter Chips -->
    <div class="role-filters-row">
      <button
        v-for="tab in roleTabs"
        :key="tab.value"
        type="button"
        class="role-filter-chip"
        :class="{ active: activeRole === tab.value }"
        @click="emit('filter-role', tab.value)"
      >
        <span>{{ tab.label }}</span>
        <span class="chip-count">{{ tab.count }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import AdminTopHeader from './AdminTopHeader.vue';

const props = withDefaults(
  defineProps<{
    activeRole?: string;
    counts?: {
      all: number;
      admin: number;
      receptionist: number;
      doctor: number;
      patient: number;
    };
  }>(),
  {
    activeRole: 'all',
    counts: () => ({
      all: 0,
      admin: 0,
      receptionist: 0,
      doctor: 0,
      patient: 0,
    }),
  }
);

const emit = defineEmits<{
  (e: 'search', q: string): void;
  (e: 'filter-role', role: string): void;
}>();

const { t } = useI18n();

// 2. Data (refs, reactive state)
const searchQuery = ref('');
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

// 3. Computed (computed properties)
const roleTabs = computed(() => [
  { value: 'all', label: t('All'), count: props.counts.all },
  { value: 'admin', label: t('Admin'), count: props.counts.admin },
  { value: 'receptionist', label: t('Receptionist'), count: props.counts.receptionist },
  { value: 'patient', label: t('Patient'), count: props.counts.patient },
]);

// 4. Methods (functions, handlers)
const onSearchInput = () => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    emit('search', searchQuery.value.trim());
  }, 250);
};

const clearSearch = () => {
  searchQuery.value = '';
  emit('search', '');
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-users-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 4px;

  .search-input-box {
    position: relative;
    width: 100%;
    display: flex;
    align-items: center;

    .search-icon {
      position: absolute;
      inset-inline-start: 14px;
      color: var(--unity-text-dim);
      font-size: 0.95rem;
      pointer-events: none;
    }

    input {
      width: 100%;
      height: 46px;
      background: var(--unity-surface);
      border: 1.5px solid var(--unity-border);
      border-radius: 14px;
      padding-inline-start: 40px;
      padding-inline-end: 38px;
      font-size: 0.86rem;
      font-family: inherit;
      color: var(--unity-text-main);
      transition: all 0.2s;

      &:focus {
        outline: none;
        border-color: var(--unity-primary);
        box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.12);
      }

      &::placeholder {
        color: var(--unity-text-dim);
        font-size: 0.82rem;
      }
    }

    .clear-search-btn {
      position: absolute;
      inset-inline-end: 10px;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: none;
      background: var(--unity-bg);
      color: var(--unity-text-dim);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
  }

  .role-filters-row {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    .role-filter-chip {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid var(--unity-border);
      background: var(--unity-surface);
      color: var(--unity-text-muted);
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s;

      .chip-count {
        padding: 0 5px;
        border-radius: 999px;
        background: var(--unity-bg);
        color: var(--unity-text-dim);
        font-size: 0.66rem;
      }

      &.active {
        background: var(--unity-primary);
        border-color: var(--unity-primary);
        color: #ffffff;

        .chip-count {
          background: rgba(255, 255, 255, 0.2);
          color: #ffffff;
        }
      }
    }
  }
}
</style>
