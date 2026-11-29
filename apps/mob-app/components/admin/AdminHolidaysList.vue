<template>
  <div class="admin-holidays-list">
    <AppVirtualList
      :items="holidays"
      :has-more="hasMore"
      :loading="loading"
      :page-size="10"
      @load-more="emit('load-more')"
    >
      <template #item="{ item }">
        <AdminHolidayCard
          :holiday="item"
          @edit="emit('edit', $event)"
          @toggle="emit('toggle', $event)"
          @delete="emit('delete', $event)"
        />
      </template>

      <template #empty>
        <div class="empty-holidays-state">
          <i class="pi pi-calendar-minus"></i>
          <h5>{{ t('No holidays scheduled') }}</h5>
          <p>{{ t('Add hospital, clinic, or doctor leaves to automatically block bookings.') }}</p>
          <button type="button" class="btn-reset-search" @click="emit('reset')">
            {{ t('Reset Filters') }}
          </button>
        </div>
      </template>
    </AppVirtualList>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { useI18n } from '@shared/composables/useI18n';
import AdminHolidayCard from './AdminHolidayCard.vue';
import AppVirtualList from '@shared/components/common/AppVirtualList.vue';

withDefaults(
  defineProps<{
    holidays?: any[];
    hasMore?: boolean;
    loading?: boolean;
  }>(),
  {
    holidays: () => [],
    hasMore: false,
    loading: false,
  }
);

const emit = defineEmits<{
  (e: 'edit', holiday: any): void;
  (e: 'toggle', holiday: any): void;
  (e: 'delete', holiday: any): void;
  (e: 'load-more'): void;
  (e: 'reset'): void;
}>();

const { t } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-holidays-list {
  display: flex;
  flex-direction: column;
  width: 100%;

  .empty-holidays-state {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 40px 20px;
    gap: 8px;
    background: var(--unity-surface);
    border: 1px solid var(--unity-border-subtle);
    border-radius: 16px;

    i {
      font-size: 2rem;
      color: var(--unity-text-dim);
      opacity: 0.6;
    }

    h5 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--unity-text-main);
    }

    p {
      margin: 0;
      font-size: 0.8rem;
      color: var(--unity-text-dim);
    }

    .btn-reset-search {
      margin-top: 6px;
      padding: 8px 16px;
      border-radius: 10px;
      border: 1px solid var(--unity-primary);
      background: transparent;
      color: var(--unity-primary);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }
  }
}
</style>
