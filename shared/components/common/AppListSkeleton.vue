<template>
  <div class="list-skeleton-stack" aria-hidden="true">
    <div v-for="i in count" :key="i" class="skeleton-entity-card" :class="`is-${variant}`">
      <div class="skeleton-card-top">
        <div class="skeleton-shimmer skeleton-icon" :class="{ 'is-circle': variant === 'doctor' }"></div>
        <div class="skeleton-lines">
          <div class="skeleton-shimmer line-title"></div>
          <div class="skeleton-shimmer line-sub"></div>
        </div>
        <div class="skeleton-shimmer skeleton-chevron"></div>
      </div>

      <div class="skeleton-card-foot">
        <div class="skeleton-shimmer line-meta"></div>
        <div class="skeleton-shimmer line-action"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
withDefaults(
  defineProps<{
    count?: number;
    variant?: 'card' | 'doctor';
  }>(),
  {
    count: 4,
    variant: 'card',
  }
);

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.list-skeleton-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.skeleton-entity-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.skeleton-card-top {
  display: flex;
  align-items: center;
  gap: 12px;

  .skeleton-icon {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    flex-shrink: 0;

    &.is-circle {
      border-radius: 50%;
    }
  }

  .skeleton-lines {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 7px;

    .line-title {
      height: 14px;
      width: 58%;
      border-radius: 7px;
    }

    .line-sub {
      height: 11px;
      width: 38%;
      border-radius: 6px;
    }
  }

  .skeleton-chevron {
    width: 24px;
    height: 24px;
    border-radius: 8px;
    flex-shrink: 0;
  }
}

.skeleton-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px dashed var(--unity-border);

  .line-meta {
    height: 12px;
    width: 28%;
    border-radius: 6px;
  }

  .line-action {
    height: 12px;
    width: 22%;
    border-radius: 6px;
  }
}

.skeleton-shimmer {
  background: linear-gradient(
    90deg,
    var(--unity-bg) 25%,
    var(--unity-border-light, rgba(148, 163, 184, 0.16)) 50%,
    var(--unity-bg) 75%
  );
  background-size: 200% 100%;
  animation: unityListShimmer 1.4s infinite ease-in-out;
}

@keyframes unityListShimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
