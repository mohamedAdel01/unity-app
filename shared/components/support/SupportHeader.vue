<template>
  <header class="support-header">
    <div class="header-main-row">
      <button class="back-action-btn" type="button" @click="emit('back')" :aria-label="t('Back')">
        <i :class="isRtl ? 'pi pi-arrow-right' : 'pi pi-arrow-left'"></i>
      </button>

      <div class="header-titles">
        <h1 class="page-title">{{ t('Help & Technical Support') }}</h1>
        <p class="page-subtitle">{{ t('We are here to assist you every day except Friday') }}</p>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { useI18n } from '@shared/composables/useI18n';

const emit = defineEmits<{
  (e: 'back'): void;
}>();

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.support-header {
  padding: 12px 0 6px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;

  .header-main-row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .back-action-btn {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: var(--unity-surface);
    border: 1px solid var(--unity-border);
    color: var(--unity-text-main);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1rem;
    transition: all 0.2s ease;
    flex-shrink: 0;

    &:active {
      transform: scale(0.95);
      background: var(--unity-surface-muted);
    }
  }

  .header-titles {
    flex: 1;
    min-width: 0;

    .page-title {
      font-size: 1.05rem;
      font-weight: 600;
      color: var(--unity-text-muted);
      margin: 0;
      line-height: 1.3;
    }

    .page-subtitle {
      font-size: 0.8rem;
      color: var(--unity-text-secondary);
      margin: 2px 0 0;
      line-height: 1.2;
    }
  }
}
</style>

