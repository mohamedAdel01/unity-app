<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click="emit('close')">
    <div class="modal-sheet" @click.stop>
      <div class="modal-head">
        <div class="title-with-icon">
          <i class="pi pi-folder-open head-icon"></i>
          <h4>{{ props.category?.id ? t('Edit Examination Category') : t('New Examination Category') }}</h4>
        </div>
        <button class="btn-close" :aria-label="t('Close')" @click="emit('close')">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <form class="modal-body" @submit.prevent="saveCategory">
        <div class="form-body">
          <!-- Category Name (Arabic) -->
          <div class="form-group">
            <label class="field-label">{{ t('Category Name (Arabic)') }} <span class="required">*</span></label>
            <input 
              v-model="form.name_ar" 
              type="text" 
              class="input-field" 
              :placeholder="t('e.g. Blood Tests & Labs')"
              dir="rtl"
              required 
              autofocus
            />
          </div>

          <!-- Category Name (English) -->
          <div class="form-group">
            <label class="field-label">{{ t('Category Name (English)') }} <span class="required">*</span></label>
            <input 
              v-model="form.name_en" 
              type="text" 
              class="input-field" 
              placeholder="e.g. Blood Tests & Labs"
              dir="ltr"
              required
            />
          </div>

          <!-- Category Icon -->
          <div class="form-group">
            <label class="field-label">{{ t('Category Icon') }}</label>
            <div class="icon-picker-grid">
              <button
                v-for="item in EXAMINATION_CATEGORY_ICONS"
                :key="item.key"
                type="button"
                class="icon-option-btn"
                :class="{ selected: form.icon === item.key }"
                :title="isRtl ? item.label_ar : item.label_en"
                :aria-label="isRtl ? item.label_ar : item.label_en"
                @click="form.icon = form.icon === item.key ? '' : item.key"
              >
                <img :src="`/images/examinations/${item.key}.svg`" :alt="item.key" />
                <span>{{ isRtl ? item.short_ar : item.short_en }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button type="submit" class="btn-submit" :disabled="!isFormValid || submitting">
            <i v-if="submitting" class="pi pi-spin pi-spinner"></i>
            <span v-else>{{ props.category?.id ? t('Save Changes') : t('Create Category') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch, onUnmounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useAppToast } from '@shared/composables/useAppToast';
import { useModalState } from '@shared/composables/useModalState';
import { useGlobalStore } from '@shared/stores/global';
import { EXAMINATION_CATEGORY_ICONS } from '@shared/constants/examinationCategoryIcons';

interface Category {
  id?: string | number;
  name_ar?: string;
  name_en?: string;
  icon?: string | null;
  sort_order?: number;
  is_active?: boolean;
}

const props = defineProps<{
  isOpen: boolean;
  category?: Category | null;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'saved', category: any): void;
  (e: 'deleted', id: string | number): void;
}>();

const { t, isRtl } = useI18n();
const api = useUnityApi();
const toast = useAppToast();
const globalStore = useGlobalStore();
const { registerModalOpen, registerModalClose } = useModalState();

// 2. Data (refs, reactive state)
const deleting = ref(false);
const form = ref<{
  name_ar: string;
  name_en: string;
  icon: string;
  sort_order: number | string;
}>({
  name_ar: '',
  name_en: '',
  icon: '',
  sort_order: 0,
});

// 3. Computed (computed properties)
const submitting = computed(() => {
  return (
    globalStore.loading.includes('ADMIN_CREATE_EXAMINATION_CATEGORY') ||
    globalStore.loading.includes('ADMIN_UPDATE_EXAMINATION_CATEGORY')
  );
});

const isFormValid = computed(() => {
  return (
    form.value.name_ar.trim().length >= 2 ||
    form.value.name_en.trim().length >= 2
  );
});

// 4. Methods (functions, handlers)
const saveCategory = async () => {
  if (!isFormValid.value || submitting.value) return;
  try {
    const payload = {
      name_ar: form.value.name_ar.trim(),
      name_en: form.value.name_en.trim() || null,
      icon: form.value.icon || null,
      sort_order: Number(form.value.sort_order) || 0,
    };

    const res = await api.apiRequest({
      service: props.category?.id ? 'ADMIN_UPDATE_EXAMINATION_CATEGORY' : 'ADMIN_CREATE_EXAMINATION_CATEGORY',
      payload: props.category?.id ? { id: props.category.id, ...payload } : payload,
    });

    emit('saved', res?.data || { ...(props.category?.id ? props.category : {}), ...payload });
    emit('close');
    toast.show({
      title: props.category?.id ? t('Category updated successfully!') : t('Category created successfully!'),
      type: 'success',
    });
  } catch (err: any) {
    toast.show({
      title: err?.message || (props.category?.id ? t('Failed to update category') : t('Failed to save category')),
      type: 'error',
    });
  }
};

const deleteCategory = async () => {
  if (!props.category?.id || deleting.value) return;
  try {
    deleting.value = true;
    await api.apiRequest({
      service: 'ADMIN_DELETE_EXAMINATION_CATEGORY',
      payload: { id: props.category.id },
    });
    emit('deleted', props.category.id);
    emit('close');
    toast.show({
      title: t('Category deleted successfully!'),
      type: 'success',
    });
  } catch (err: any) {
    toast.show({
      title: err?.message || t('Failed to delete category'),
      type: 'error',
    });
  } finally {
    deleting.value = false;
  }
};

// 5. Watches (watch, watchEffect)
watch(
  () => props.category,
  (val) => {
    if (val) {
      form.value = {
        name_ar: val.name_ar || '',
        name_en: val.name_en || '',
        icon: val.icon || '',
        sort_order: val.sort_order || 0,
      };
    } else {
      form.value = {
        name_ar: '',
        name_en: '',
        icon: '',
        sort_order: 0,
      };
    }
  },
  { immediate: true }
);

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      registerModalOpen();
    } else {
      registerModalClose();
    }
  },
  { immediate: true }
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
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;

  @media (min-width: 640px) {
    align-items: center;
    padding: 20px;
  }
}

.modal-sheet {
  width: 100%;
  max-width: 460px;
  max-height: 92dvh;
  max-height: 92dvh;
  background: var(--unity-surface);
  border-radius: 28px 28px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  direction: rtl;
  overflow: hidden;

  @media (min-width: 640px) {
    border-radius: 28px;
    padding: 0;
  }

  .modal-head {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--unity-border-light);
    background: var(--unity-surface);

    .title-with-icon {
      display: flex;
      align-items: center;
      gap: 10px;

      .head-icon {
        font-size: 1.2rem;
        color: var(--unity-primary);
        background: var(--unity-primary-light);
        padding: 8px;
        border-radius: 12px;
      }

      h4 {
        font-size: 1.05rem;
        font-weight: 800;
        color: var(--unity-text-main);
        margin: 0;
      }
    }

    .btn-close {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--unity-bg);
      border: 1px solid var(--unity-border);
      color: var(--unity-text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;

      &:hover {
        background: var(--unity-border);
        color: var(--unity-text-main);
      }
    }
  }

  .modal-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    text-align: right;

    .form-body {
      flex: 1;
      overflow-y: auto;
      min-height: 0;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      -webkit-overflow-scrolling: touch;

      .form-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .two-col-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .field-label {
      font-size: 0.78rem;
      font-weight: 500;
      color: var(--unity-text-muted);

      .required {
        color: #ef4444;
      }
    }

    .input-field {
      width: 100%;
      height: 44px;
      background: var(--unity-bg);
      border: 1.5px solid var(--unity-border);
      border-radius: 12px;
      padding: 0 14px;
      font-size: 0.86rem;
      color: var(--unity-text-main);
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s;

      &:focus {
        border-color: var(--unity-primary);
      }

      &.textarea {
        height: auto;
        padding: 8px 12px;
        resize: none;
      }
    }

    .icon-selector-shell {
      position: relative;
      display: flex;
      align-items: center;
      background: var(--unity-bg);
      border: 1.5px solid var(--unity-border);
      border-radius: 12px;
      padding: 0 12px;
      height: 44px;

      i {
        font-size: 1.05rem;
        color: var(--unity-primary);
        margin-left: 8px;
      }

      .input-select {
        flex: 1;
        height: 100%;
        background: transparent;
        border: none;
        outline: none;
        font-size: 0.86rem;
        color: var(--unity-text-main);
        font-family: inherit;
        cursor: pointer;
      }
    }

    }

    .modal-actions {
      flex: 0 0 auto;
      width: 100%;
      box-sizing: border-box;
      display: flex;
      padding: 14px 20px max(20px, env(safe-area-inset-bottom, 20px));
      border-top: 1px solid var(--unity-border);
      background: var(--unity-surface);
      margin-top: auto;
      z-index: 10;

      .btn-submit {
        width: 100%;
        flex: 1;
        height: 48px;
        border-radius: 12px;
        font-weight: 700;
        font-size: 0.90rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: all 0.2s;
        background: var(--unity-primary);
        border: none;
        color: #ffffff;
        box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.25);

        &:hover:not(:disabled) {
          background: var(--unity-primary-dark);
        }

        &:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
      }
    }
  }
}

.icon-picker-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  max-height: 280px;
  overflow-y: auto;
  padding: 4px 2px;

  .icon-option-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 10px 6px;
    border-radius: 12px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-bg);
    cursor: pointer;
    transition: all 0.18s ease;
    min-width: 0;

    img {
      width: 24px;
      height: 24px;
      object-fit: contain;
      opacity: 0.85;
    }

    span {
      font-size: 0.62rem;
      font-weight: 400;
      color: var(--unity-text-muted);
      text-align: center;
      line-height: 1.15;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    &:hover {
      border-color: var(--unity-primary);
      background: var(--unity-surface);
    }

    &.selected {
      border-color: var(--unity-primary);
      background: var(--unity-primary-light);
      box-shadow: 0 0 0 2px rgba(var(--unity-primary-rgb), 0.16);

      img {
        opacity: 1;
      }

      span {
        color: var(--unity-primary);
        font-weight: 600;
      }
    }
  }
}
</style>
