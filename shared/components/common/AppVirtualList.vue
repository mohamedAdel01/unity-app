<template>
  <div class="app-virtual-list">
    <!-- 1. Items List (Windowed 10 by 10) -->
    <div v-if="items.length > 0" class="virtual-items-stack">
      <div 
        v-for="(item, index) in items" 
        :key="getItemKey(item, index)"
        class="virtual-item-wrapper"
      >
        <slot name="item" :item="item" :index="index" />
      </div>

      <!-- 2. Infinite Scroll Sentinel / Skeleton Loading Row -->
      <div ref="sentinelRef" class="virtual-sentinel">
        <!-- Skeleton Loading State for Next Batch -->
        <div v-if="loading" class="loading-more-skeleton">
          <AppListSkeleton :count="2" />
        </div>

        <!-- Auto-Load Sentinel Spacer when hasMore and not loading -->
        <div v-else-if="hasMore" class="sentinel-spacer" aria-hidden="true" />

        <!-- End of List Pill -->
        <div v-else-if="items.length >= 10" class="end-of-list-pill">
          <i class="pi pi-check-circle"></i>
          <span>{{ t('Showing all') }} {{ items.length }} {{ t('items') }}</span>
        </div>
      </div>
    </div>

    <!-- 3. Empty State (Slot or Default) -->
    <div v-else-if="!loading" class="virtual-empty-state">
      <slot name="empty">
        <div class="default-empty-card">
          <i class="pi pi-inbox empty-icon"></i>
          <h5>{{ emptyTitle || t('No items found') }}</h5>
          <p>{{ emptySubtitle || t('There are currently no items to display.') }}</p>
        </div>
      </slot>
    </div>

    <!-- 4. Initial Loading State -->
    <div v-else class="virtual-initial-loading">
      <AppListSkeleton :count="4" />
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import AppListSkeleton from './AppListSkeleton.vue';

const props = withDefaults(
  defineProps<{
    items?: any[];
    hasMore?: boolean;
    loading?: boolean;
    pageSize?: number;
    totalCount?: number;
    emptyTitle?: string;
    emptySubtitle?: string;
  }>(),
  {
    items: () => [],
    hasMore: false,
    loading: false,
    pageSize: 10,
    totalCount: 0,
    emptyTitle: '',
    emptySubtitle: '',
  }
);

const emit = defineEmits<{
  (e: 'load-more'): void;
}>();

const { t } = useI18n();

// 2. Data (refs, reactive state)
const sentinelRef = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;
let isThrottled = false;

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const getItemKey = (item: any, fallbackIndex: number) => {
  return item?.id || item?._id || item?.key || `v-item-${fallbackIndex}`;
};

const onTriggerLoadMore = () => {
  if (props.loading || !props.hasMore || isThrottled) return;
  isThrottled = true;
  emit('load-more');
  setTimeout(() => {
    isThrottled = false;
  }, 400);
};

const setupObserver = () => {
  if (typeof IntersectionObserver === 'undefined') return;
  if (observer) {
    observer.disconnect();
    observer = null;
  }

  observer = new IntersectionObserver(
    (entries) => {
      const first = entries[0];
      if (first && first.isIntersecting) {
        onTriggerLoadMore();
      }
    },
    {
      root: null,
      rootMargin: '240px',
      threshold: 0,
    }
  );

  if (sentinelRef.value) {
    observer.observe(sentinelRef.value);
  }
};

const checkSentinelInView = () => {
  if (typeof window === 'undefined' || !sentinelRef.value || props.loading || !props.hasMore) return;
  const rect = sentinelRef.value.getBoundingClientRect();
  if (rect.top <= window.innerHeight + 240) {
    onTriggerLoadMore();
  }
};

// 5. Watches (watch, watchEffect)
watch(sentinelRef, (el) => {
  if (!el) return;
  setupObserver();
  nextTick(() => checkSentinelInView());
});

watch(
  () => [props.loading, props.hasMore, props.items.length],
  ([isLoading, hasMore]) => {
    if (!isLoading && hasMore) {
      nextTick(() => checkSentinelInView());
    }
  }
);

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  setupObserver();
});

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.app-virtual-list {
  display: flex;
  flex-direction: column;
  width: 100%;

  .virtual-items-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;

    @media (min-width: 640px) {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
      align-items: start;
    }

    @media (min-width: 1024px) {
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }
  }

  .virtual-item-wrapper {
    width: 100%;
    min-width: 0;
  }

  .virtual-sentinel {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px 0 6px;
    width: 100%;
    grid-column: 1 / -1;

    .loading-more-skeleton {
      width: 100%;
    }

    .sentinel-spacer {
      width: 100%;
      height: 24px;
    }

    .end-of-list-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 9999px;
      background: var(--unity-bg);
      color: var(--unity-text-muted);
      font-size: 0.72rem;
      font-weight: 600;

      i {
        font-size: 0.75rem;
        color: var(--unity-accent);
      }
    }
  }

  .virtual-empty-state {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    width: 100%;
    padding: 10px 0;

    .default-empty-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 36px 20px;
      background: var(--unity-surface);
      border: 1px dashed var(--unity-border);
      border-radius: 20px;
      width: 100%;
      max-width: 420px;

      .empty-icon {
        font-size: 2.2rem;
        color: var(--unity-text-muted);
        opacity: 0.5;
        margin-bottom: 12px;
      }

      h5 {
        font-size: 0.95rem;
        font-weight: 800;
        color: var(--unity-text-main);
        margin: 0 0 6px;
      }

      p {
        font-size: 0.78rem;
        color: var(--unity-text-muted);
        margin: 0;
        line-height: 1.5;
      }
    }
  }

  .virtual-initial-loading {
    width: 100%;
  }
}
</style>

