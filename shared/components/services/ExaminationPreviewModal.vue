<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click="close">
      <div class="examination-preview-sheet" @click.stop>
        <!-- Modal Top Bar -->
        <div class="preview-header">
          <div class="header-title-wrap">
            <div class="header-icon">
              <AppExamIcon :size="20" />
            </div>
            <h4>{{ t('Service Details') }}</h4>
          </div>
          <button type="button" class="btn-close" :aria-label="t('Close')" @click="close">
            <i class="pi pi-times"></i>
          </button>
        </div>

        <!-- Scrollable Modal Content -->
        <div class="preview-body">
          <!-- Circular Examination Icon Showcase -->
          <div class="exam-icon-banner">
            <div class="exam-icon-ring">
              <AppExamIcon :size="44" />
            </div>
          </div>

          <!-- Examination Identification Row -->
          <div class="exam-meta-section">
            <h3 class="exam-full-name">{{ examName }}</h3>

            <div class="exam-tags-row">
              <span v-if="examCategory" class="meta-tag category-tag">
                <i class="pi pi-tag"></i>
                <span>{{ examCategory }}</span>
              </span>
            </div>
          </div>

          <!-- Examination Description Section -->
          <div class="exam-description-section">
            <div class="section-title-row">
              <i class="pi pi-info-circle"></i>
              <h5>{{ t('About Service') }}</h5>
            </div>

            <div class="description-card">
              <p v-if="examDescription" class="description-text">
                {{ examDescription }}
              </p>
              <div v-else class="empty-description">
                <i class="pi pi-file"></i>
                <span>{{ t('No description available for this service yet.') }}</span>
              </div>
            </div>
          </div>

          <!-- Key Service Highlights (Price & Duration) -->
          <div class="service-highlights-grid">
            <div class="highlight-card">
              <span class="highlight-label">{{ t('Price') }}</span>
              <strong v-if="examPrice > 0" class="highlight-val">{{ examPrice }} {{ t('EGP') }}</strong>
              <strong v-else class="highlight-val">{{ t('Depends on case') }}</strong>
            </div>

            <div class="highlight-card">
              <span class="highlight-label">{{ t('Service Duration') }}</span>
              <strong class="highlight-val">{{ examDuration }} {{ t('mins') }}</strong>
            </div>
          </div>
        </div>

        <!-- Sticky Footer Action -->
        <div class="preview-footer">
          <button type="button" class="btn-book-action" @click="handleBook">
            <i class="pi pi-calendar-plus"></i>
            <span>{{ t('Book This Service') }}</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed, watch, onUnmounted } from 'vue';
import { useI18n, resolveI18nText } from '@shared/composables/useI18n';
import { useModalState } from '@shared/composables/useModalState';
import AppExamIcon from '../common/AppExamIcon.vue';

const props = defineProps<{
  isOpen: boolean;
  examination?: any;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'book', examination: any): void;
}>();

const { t, isRtl } = useI18n();
const { registerModalOpen, registerModalClose } = useModalState();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const examName = computed(() => {
  const e = props.examination;
  if (!e) return '';
  if (isRtl.value) {
    return resolveI18nText(e.name_ar || e.name || e.name_en || '');
  }
  return resolveI18nText(e.name_en || e.name || e.name_ar || '');
});

const examCategory = computed(() => {
  const cat = props.examination?.examination_category || props.examination?.category;
  if (!cat) return '';
  if (typeof cat === 'string') return cat;
  if (isRtl.value) {
    return resolveI18nText(cat.name_ar || cat.name || cat.name_en || '');
  }
  return resolveI18nText(cat.name_en || cat.name || cat.name_ar || '');
});

const examDescription = computed(() => {
  const e = props.examination;
  if (!e) return '';
  const raw = isRtl.value
    ? (e.description_ar || e.description || e.description_en || '')
    : (e.description_en || e.description || e.description_ar || '');
  return resolveI18nText(raw).trim();
});

const examPrice = computed(() => {
  const val = Number(props.examination?.price ?? 0);
  return Number.isFinite(val) && val > 0 ? val : 0;
});

const examDuration = computed(() => {
  const val = Number(props.examination?.duration ?? 15);
  return Number.isFinite(val) && val > 0 ? val : 15;
});

// 4. Methods (functions, handlers)
const close = () => {
  emit('close');
};

const handleBook = () => {
  const target = props.examination;
  emit('close');
  if (target) {
    emit('book', target);
  }
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      registerModalOpen();
    } else {
      registerModalClose();
    }
  }
);

// 6. Hooks (onMounted, onUnmounted, etc.)
onUnmounted(() => {
  if (props.isOpen) {
    registerModalClose();
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(6px);
  z-index: 120;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @media (min-width: 640px) {
    align-items: center;
    padding: 24px;
  }
}

.examination-preview-sheet {
  width: 100%;
  max-width: 480px;
  max-height: 92dvh;
  background: var(--unity-surface);
  border-radius: 28px 28px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.22);
  animation: slideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  direction: rtl;

  @media (min-width: 640px) {
    border-radius: 28px;
    max-width: 520px;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3);
  }

  :global([dir='ltr']) &,
  :global(html[dir='ltr']) & {
    direction: ltr;
  }

  @keyframes slideUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  .preview-header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--unity-border);
    background: var(--unity-surface);

    .header-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;

      .header-icon {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        background: rgba(var(--unity-primary-rgb), 0.1);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      h4 {
        margin: 0;
        font-size: 0.94rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }
    }

    .btn-close {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      color: var(--unity-text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: var(--unity-surface-muted);
        color: var(--unity-text-main);
      }
    }
  }

  .preview-body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 24px 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    -webkit-overflow-scrolling: touch;

    .exam-icon-banner {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 4px 0;

      .exam-icon-ring {
        width: 112px;
        height: 112px;
        border-radius: 50%;
        padding: 4px;
        background: linear-gradient(135deg, var(--unity-primary-light) 0%, var(--unity-primary-soft) 100%);
        border: 2.5px solid var(--unity-primary-border);
        color: var(--unity-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 10px 25px rgba(var(--unity-primary-rgb), 0.14);
      }
    }

    .exam-meta-section {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;

      .exam-full-name {
        margin: 0;
        font-size: 1.3rem;
        font-weight: 800;
        color: var(--unity-text-main);
        line-height: 1.3;
      }

      .exam-tags-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;

        .meta-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 700;

          &.category-tag {
            background: var(--unity-primary-light);
            color: var(--unity-primary);
            border: 1px solid var(--unity-primary-border);
          }
        }
      }
    }

    .exam-description-section {
      display: flex;
      flex-direction: column;
      gap: 10px;

      .section-title-row {
        display: flex;
        align-items: center;
        gap: 8px;

        i {
          font-size: 1rem;
          color: var(--unity-primary);
        }

        h5 {
          margin: 0;
          font-size: 0.92rem;
          font-weight: 800;
          color: var(--unity-text-main);
        }
      }

      .description-card {
        background: var(--unity-bg);
        border: 1px solid var(--unity-border);
        border-radius: 16px;
        padding: 14px 16px;

        .description-text {
          margin: 0;
          font-size: 0.86rem;
          line-height: 1.65;
          color: var(--unity-text-secondary);
          white-space: pre-line;
        }

        .empty-description {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          color: var(--unity-text-dim);
          font-style: italic;

          i {
            font-size: 0.95rem;
          }
        }
      }
    }

    .service-highlights-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;

      .highlight-card {
        background: var(--unity-surface);
        border: 1px solid var(--unity-border);
        border-radius: 14px;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .highlight-label {
          font-size: 0.72rem;
          color: var(--unity-text-dim);
          font-weight: 600;
        }

        .highlight-val {
          font-size: 0.95rem;
          font-weight: 800;
          color: var(--unity-primary);
        }
      }
    }
  }

  .preview-footer {
    flex-shrink: 0;
    padding: 14px 20px calc(env(safe-area-inset-bottom, 0px) + 12px);
    border-top: 1px solid var(--unity-border);
    background: var(--unity-surface);

    .btn-book-action {
      width: 100%;
      height: 48px;
      border-radius: 14px;
      background: var(--unity-primary);
      color: #ffffff;
      border: none;
      font-size: 0.92rem;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.25);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

      &:hover {
        background: var(--unity-primary-dark);
        transform: translateY(-1px);
        box-shadow: 0 6px 18px rgba(var(--unity-primary-rgb), 0.3);
      }

      &:active {
        transform: scale(0.98);
      }

      i {
        font-size: 1.05rem;
      }
    }
  }
}
</style>
