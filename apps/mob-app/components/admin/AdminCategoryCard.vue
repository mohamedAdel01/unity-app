<template>
  <div class="admin-category-card" :class="{ 'is-inactive': !category.is_active }" @click="emit('select', category)">
    <div class="card-top">
      <div class="icon-box category">
        <img v-if="categoryIconSrc" :src="categoryIconSrc" :alt="primaryName" class="category-svg-icon" />
        <i v-else :class="categoryIcon"></i>
      </div>

      <div class="entity-info">
        <h4>{{ primaryName }}</h4>
      </div>

      <div class="card-controls" @click.stop>
        <button 
          type="button"
          class="unity-switch-toggle" 
          :class="{ 'active': category.is_active }"
          :aria-checked="category.is_active"
          role="switch"
          :title="category.is_active ? t('Active') : t('Inactive')"
          @click.stop="emit('toggle-status', category)"
        >
          <span class="switch-slider"></span>
        </button>

        <button 
          type="button" 
          class="btn-card-edit" 
          :title="t('Edit Category')"
          :aria-label="t('Edit Category')"
          @click.stop="emit('edit', category)"
        >
          <i class="pi pi-pencil"></i>
        </button>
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
        <span>{{ category.examinations_count ?? 0 }} {{ t('Services') }}</span>
      </span>

      <div class="view-services-btn">
        <span>{{ t('View Services') }}</span>
        <i :class="isRtl ? 'pi pi-chevron-left' : 'pi pi-chevron-right'"></i>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { computed } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { getExaminationCategoryIconSrc } from '@shared/constants/examinationCategoryIcons';

interface Category {
  id: string | number;
  name_ar?: string;
  name_en?: string;
  name?: string;
  description_ar?: string;
  description_en?: string;
  description?: string;
  icon?: string;
  examinations_count?: number;
  is_active?: boolean;
}

const props = defineProps<{
  category: Category;
}>();

const emit = defineEmits<{
  (e: 'toggle-status', category: Category): void;
  (e: 'edit', category: Category): void;
  (e: 'select', category: Category): void;
}>();

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)

// 3. Computed (computed properties)
const primaryName = computed(() => {
  return isRtl.value
    ? (props.category?.name_ar || props.category?.name || props.category?.name_en || '')
    : (props.category?.name_en || props.category?.name || props.category?.name_ar || '');
});

const categoryIconSrc = computed(() => {
  return getExaminationCategoryIconSrc(props.category?.icon);
});

const categoryIcon = computed(() => {
  if (props.category?.icon) return props.category.icon;
  const name = ((props.category?.name_ar || props.category?.name || props.category?.name_en || '') + '').toLowerCase();
  if (name.includes('دم') || name.includes('تحاليل') || name.includes('blood') || name.includes('lab')) return 'pi pi-chart-line';
  if (name.includes('جلد') || name.includes('derma') || name.includes('بشرة')) return 'pi pi-heart';
  if (name.includes('قلب') || name.includes('cardio')) return 'pi pi-heart-fill';
  if (name.includes('أشعة') || name.includes('x-ray') || name.includes('scan')) return 'pi pi-camera';
  if (name.includes('أسنان') || name.includes('dental')) return 'pi pi-shield';
  if (name.includes('أطفال') || name.includes('pediatric')) return 'pi pi-user';
  return 'pi pi-folder';
});

// 4. Methods (functions, handlers)

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-category-card {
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

  &.is-inactive {
    opacity: 0.72;

    &:hover {
      border-color: var(--unity-border);
      transform: none;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
    }
  }

  &:hover {
    border-color: var(--unity-primary);
    transform: translateY(-1px);
    box-shadow: 0 4px 14px rgba(var(--unity-primary-rgb), 0.08);

    .view-services-btn {
      opacity: 0.9;
    }
  }

  .card-top {
    display: flex;
    align-items: center;
    gap: 9px;

    .icon-box {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      flex-shrink: 0;

      i {
        font-size: 1rem;
      }

      img.category-svg-icon {
        width: 19px;
        height: 19px;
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
    }

    .entity-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
      text-align: start;

      :global(html[dir='ltr']) &,
      :global([dir='ltr']) & {
        text-align: left;
      }

      :global(html[dir='rtl']) &,
      :global([dir='rtl']) & {
        text-align: right;
      }

      h4 {
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--unity-text-main);
        margin: 0;
        line-height: 1.35;
      }
    }

    .card-controls {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;

      .unity-switch-toggle {
        position: relative;
        width: 36px;
        height: 20px;
        border-radius: 9999px;
        background: #cbd5e1;
        border: none;
        padding: 2px;
        cursor: pointer;
        outline: none;
        display: inline-flex;
        align-items: center;
        transition: background-color 0.25s ease;
        flex-shrink: 0;
        direction: ltr;

        .switch-slider {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
          transform: translateX(0);
        }

        &.active {
          background: var(--unity-primary-hover);

          .switch-slider {
            transform: translateX(16px);
          }
        }

        &:focus-visible {
          box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--unity-primary-hover);
        }
      }

      .btn-card-edit {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        background: var(--unity-primary-light);
        border: 1.5px solid var(--unity-primary-tint);
        color: var(--unity-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.88rem;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        padding: 0;

        i {
          font-size: 0.88rem;
          color: var(--unity-primary);
        }

        &:hover {
          background: var(--unity-primary-tint);
          border-color: var(--unity-primary-muted);
          color: var(--unity-primary-hover);
          transform: translateY(-1px);

          i {
            color: var(--unity-primary-hover);
          }
        }

        :global([data-theme='dark']) &,
        :global(html.dark) & {
          background: rgba(var(--unity-accent-rgb), 0.14);
          border-color: rgba(var(--unity-accent-rgb), 0.28);
          color: var(--unity-accent-light);

          i {
            color: var(--unity-accent-light);
          }

          &:hover {
            background: rgba(var(--unity-accent-rgb), 0.22);
            border-color: rgba(var(--unity-accent-rgb), 0.4);
            color: var(--unity-primary-muted);

            i {
              color: var(--unity-primary-muted);
            }
          }
        }

        &:active {
          transform: scale(0.96);
        }
      }
    }
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid var(--unity-border);
    padding-top: 10px;

    .capacity-text {
      font-size: 0.75rem;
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

    .view-services-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.74rem;
      font-weight: 500;
      color: var(--unity-primary);
      transition: all 0.2s ease;

      i {
        font-size: 0.70rem;
      }
    }
  }
}
</style>