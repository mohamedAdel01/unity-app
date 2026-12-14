<template>
  <div class="admin-promotions-tabs">
    <!-- ============================================== -->
    <!-- 1. OFFERS TAB                                  -->
    <!-- ============================================== -->
    <div v-if="activeTab === 'offers'" class="offers-panel">
      <AppVirtualList
        :items="offers"
        :has-more="offersHasMore"
        :loading="offersLoading"
        :page-size="10"
        @load-more="emit('load-more-offers')"
      >
        <template #item="{ item: offer }">
          <div class="promotion-item-card offer-card" :class="{ 'is-inactive': !offer.is_active || isOfferExpired(offer.expires_at) }">
            <div class="card-main">
              <!-- Offer Media / Icon -->
              <div class="media-thumb">
                <img 
                  v-if="offer.image && !failedImages.has(offer.id)" 
                  :src="resolveImageUrl(offer.image)" 
                  :alt="offer.title" 
                  class="thumb-img" 
                  @error="failedImages.add(offer.id)"
                />
                <div v-else class="thumb-placeholder">
                  <i class="pi pi-gift"></i>
                </div>
                <span v-if="getDiscountPercentage(offer)" class="discount-badge">
                  -{{ getDiscountPercentage(offer) }}%
                </span>
              </div>

              <!-- Offer Info -->
              <div class="info-cell">
                <div class="title-row">
                  <h4 class="title-ar">{{ isRtl ? (offer.title_ar || offer.title_en || offer.title) : (offer.title_en || offer.title_ar || offer.title) }}</h4>
                  <div class="title-actions">
                    <span
                      v-if="isOfferExpired(offer.expires_at)"
                      class="expired-icon-badge"
                      :title="t('Expired')"
                      :aria-label="t('Expired')"
                    >
                      <i class="pi pi-calendar-times"></i>
                    </span>
                    <button 
                      type="button"
                      class="unity-switch-toggle" 
                      :class="{
                        'active': offer.is_active && !isOfferExpired(offer.expires_at),
                        'is-expired-toggle': isOfferExpired(offer.expires_at)
                      }"
                      :aria-checked="offer.is_active && !isOfferExpired(offer.expires_at)"
                      role="switch"
                      :title="isOfferExpired(offer.expires_at) ? t('Expired') : (offer.is_active ? t('Active') : t('Inactive'))"
                      @click.stop="emit('toggle-offer', offer)"
                    >
                      <span class="switch-slider"></span>
                    </button>
                  </div>
                </div>

                <p v-if="offer.description_ar || offer.description_en || offer.description" class="desc-line">
                  {{ isRtl ? (offer.description_ar || offer.description_en || offer.description) : (offer.description_en || offer.description_ar || offer.description) }}
                </p>

                <div v-if="offer.duration || offer.expires_at" class="meta-tags-row">
                  <span v-if="offer.duration" class="duration-simple">
                    <i class="pi pi-clock"></i>
                    <span>{{ offer.duration }} {{ t('mins') }}</span>
                  </span>
                  <span
                    v-if="offer.expires_at"
                    class="expiry-simple"
                    :class="{ 'is-expired': isOfferExpired(offer.expires_at) }"
                  >
                    <span v-if="offer.duration" class="dot-sep">•</span>
                    <i class="pi pi-calendar"></i>
                    <span>
                      {{ isOfferExpired(offer.expires_at) ? t('Expired') : t('Valid until') }}
                      {{ formatExpiryDate(offer.expires_at) }}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Card Actions Bar -->
            <div class="card-actions-bar offer-footer-bar">
              <div class="price-pill">
                <strong class="current-price">{{ offer.price }} {{ t('EGP') }}</strong>
                <span v-if="offer.original_price" class="old-price">{{ offer.original_price }} {{ t('EGP') }}</span>
              </div>

              <div class="actions-group">
                <button 
                  type="button" 
                  class="action-pill edit-btn" 
                  :title="t('Edit')"
                  :aria-label="t('Edit')"
                  @click="emit('edit-offer', offer)"
                >
                  <i class="pi pi-pencil"></i>
                </button>

                <button 
                  type="button" 
                  class="action-pill delete-btn" 
                  :title="t('Delete')"
                  :aria-label="t('Delete')"
                  @click="emit('delete-offer', offer)"
                >
                  <i class="pi pi-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </template>

        <template #empty>
          <div class="empty-state-box">
            <i class="pi pi-gift"></i>
            <h5>{{ t('No offers registered yet') }}</h5>
            <p>{{ t('Create promotional offers to attract patients') }}</p>
          </div>
        </template>
      </AppVirtualList>
    </div>

    <!-- ============================================== -->
    <!-- 2. PROMOCODES TAB                              -->
    <!-- ============================================== -->
    <div v-else class="promocodes-panel">
      <AppVirtualList
        :items="promocodes"
        :has-more="promosHasMore"
        :loading="promosLoading"
        :page-size="10"
        @load-more="emit('load-more-promos')"
      >
        <template #item="{ item: promo }">
          <div class="promotion-item-card promo-card" :class="{ 'is-inactive': !promo.is_active || isOfferExpired(promo.end_date) }">
            <div class="card-main">
              <!-- Code Icon Bubble -->
              <div class="promo-code-bubble">
                <i class="pi pi-ticket"></i>
              </div>

              <!-- Promo Details -->
              <div class="info-cell">
                <div class="title-row">
                  <strong class="code-title" dir="ltr">{{ promo.code }}</strong>
                  <div class="title-actions">
                    <span
                      v-if="isOfferExpired(promo.end_date)"
                      class="expired-icon-badge"
                      :title="t('Expired')"
                      :aria-label="t('Expired')"
                    >
                      <i class="pi pi-calendar-times"></i>
                    </span>
                    <button 
                      type="button"
                      class="unity-switch-toggle" 
                      :class="{
                        'active': promo.is_active && !isOfferExpired(promo.end_date),
                        'is-expired-toggle': isOfferExpired(promo.end_date)
                      }"
                      :aria-checked="promo.is_active && !isOfferExpired(promo.end_date)"
                      role="switch"
                      :title="isOfferExpired(promo.end_date) ? t('Expired') : (promo.is_active ? t('Active') : t('Inactive'))"
                      @click.stop="emit('toggle-promocode', promo)"
                    >
                      <span class="switch-slider"></span>
                    </button>
                  </div>
                </div>

                <div class="discount-display">
                  <span class="value-highlight">
                    {{ promo.discount_type === 'percentage' ? `${promo.discount_value}%` : `${promo.discount_value} ${t('EGP')}` }}
                  </span>
                  <span class="discount-kind-text">
                    {{ promo.discount_type === 'percentage' ? t('Percentage Discount') : t('Fixed Discount') }}
                  </span>
                </div>

                <div class="meta-tags-row">
                  <span class="tag-pill">
                    <i class="pi pi-user"></i>
                    <span>{{ promo.usage_limit ? `${promo.usage_limit} ${t('Per User')}` : t('Unlimited usage') }}</span>
                  </span>
                  <span v-if="promo.used_count" class="tag-pill">
                    <i class="pi pi-check-circle"></i>
                    <span>{{ t('Total Uses') }}: {{ promo.used_count }}</span>
                  </span>
                  <span v-if="promo.min_spend" class="tag-pill">
                    <span>{{ t('Min Spend') }}: {{ promo.min_spend }} {{ t('EGP') }}</span>
                  </span>
                  <span v-if="promo.max_discount && promo.discount_type === 'percentage'" class="tag-pill">
                    <span>{{ t('Max') }}: {{ promo.max_discount }} {{ t('EGP') }}</span>
                  </span>
                  <span
                    v-if="promo.end_date"
                    class="tag-pill"
                    :class="{ 'is-expired': isOfferExpired(promo.end_date) }"
                  >
                    <i class="pi pi-calendar"></i>
                    <span>
                      {{ isOfferExpired(promo.end_date) ? t('Expired') : t('Valid until') }}
                      {{ formatExpiryDate(promo.end_date) }}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Card Actions Bar -->
            <div class="card-actions-bar">
              <button 
                type="button" 
                class="action-pill edit-btn" 
                :title="t('Edit')"
                :aria-label="t('Edit')"
                @click="emit('edit-promocode', promo)"
              >
                <i class="pi pi-pencil"></i>
              </button>

              <button 
                type="button" 
                class="action-pill delete-btn" 
                :title="t('Delete')"
                :aria-label="t('Delete')"
                @click="emit('delete-promocode', promo)"
              >
                <i class="pi pi-trash"></i>
              </button>
            </div>
          </div>
        </template>

        <template #empty>
          <div class="empty-state-box">
            <i class="pi pi-percentage"></i>
            <h5>{{ t('No promocodes created yet') }}</h5>
            <p>{{ t('Add discount coupons to offer discounts on appointments') }}</p>
          </div>
        </template>
      </AppVirtualList>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import AppVirtualList from '@shared/components/common/AppVirtualList.vue';

defineProps<{
  activeTab: 'offers' | 'promocodes';
  offers: any[];
  promocodes: any[];
  offersLoading: boolean;
  promosLoading: boolean;
  offersHasMore: boolean;
  promosHasMore: boolean;
}>();

const emit = defineEmits<{
  (e: 'load-more-offers'): void;
  (e: 'load-more-promos'): void;
  (e: 'edit-offer', offer: any): void;
  (e: 'toggle-offer', offer: any): void;
  (e: 'delete-offer', offer: any): void;
  (e: 'edit-promocode', promo: any): void;
  (e: 'toggle-promocode', promo: any): void;
  (e: 'delete-promocode', promo: any): void;
}>();

const { t, isRtl } = useI18n();

// 2. Data (refs, reactive state)
const failedImages = ref(new Set<string | number>());

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
const getDiscountPercentage = (offer: any) => {
  if (offer.original_price && Number(offer.original_price) > Number(offer.price)) {
    return Math.round(((Number(offer.original_price) - Number(offer.price)) / Number(offer.original_price)) * 100);
  }
  return null;
};

const formatExpiryDate = (val?: string | null) => {
  if (!val) return '';
  const dt = new Date(val);
  return Number.isNaN(dt.getTime()) ? '' : dt.toISOString().split('T')[0];
};

const isOfferExpired = (val?: string | null) => {
  if (!val) return false;
  const dt = new Date(val);
  return !Number.isNaN(dt.getTime()) && dt.getTime() < Date.now();
};

const resolveImageUrl = (url?: string) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) return trimmed;
  const config = useRuntimeConfig();
  const baseUrl = (config.public?.apiUrl || 'http://localhost:4000').replace(/\/+$/, '');
  if (trimmed.includes('localhost:4000')) {
    const path = trimmed.split('localhost:4000')[1];
    return `${baseUrl}${path}`;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${baseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.admin-promotions-tabs {
  display: flex;
  flex-direction: column;
  width: 100%;

  .promotion-item-card {
    background: var(--unity-surface);
    border: 1px solid var(--unity-border);
    border-radius: 18px;
    padding: 14px;
    margin-bottom: 12px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: all 0.2s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);

    &.is-inactive {
      opacity: 0.72;
      background: var(--unity-surface);
      border-color: var(--unity-border);

      &:hover {
        transform: none;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
      }
    }

    .card-main {
      display: flex;
      align-items: flex-start;
      gap: 12px;

      .media-thumb {
        position: relative;
        width: 64px;
        height: 64px;
        border-radius: 14px;
        overflow: hidden;
        background: #f0fdf4;
        border: 1px solid #dcfce7;
        flex-shrink: 0;

        .thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .thumb-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--unity-primary);
          font-size: 1.5rem;
        }

        .discount-badge {
          position: absolute;
          bottom: 2px;
          inset-inline-start: 2px;
          background: #ef4444;
          color: #fff;
          font-size: 0.62rem;
          font-weight: 800;
          padding: 1px 5px;
          border-radius: 6px;
        }
      }

      .promo-code-bubble {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: var(--unity-primary-light);
        border: 1.5px dashed var(--unity-primary-hover);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        i {
          font-size: 1.25rem;
          color: var(--unity-primary-hover);
        }
      }

      .info-cell {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;

          .code-title {
            font-size: 0.92rem;
            font-weight: 600;
            color: var(--unity-text-main);
            letter-spacing: 0.5px;
          }

          .title-ar {
            margin: 0;
            font-size: 0.88rem;
            font-weight: 600;
            color: var(--unity-text-main);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .title-actions {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
          }

          .expired-icon-badge {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: rgba(239, 68, 68, 0.12);
            color: #dc2626;
            flex-shrink: 0;

            i {
              font-size: 0.76rem;
            }
          }

          .unity-switch-toggle {
            position: relative;
            width: 36px;
            height: 20px;
            border-radius: 9999px;
            background: var(--unity-border);
            border: none;
            padding: 2px;
            cursor: pointer;
            outline: none;
            display: inline-flex;
            align-items: center;
            transition: background-color 0.25s ease;
            flex-shrink: 0;
            direction: ltr;

            &.is-expired-toggle {
              opacity: 0.55;
            }

            .switch-slider {
              width: 16px;
              height: 16px;
              border-radius: 50%;
              background: #ffffff;
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
              transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
              display: block;
            }

            &.active {
              background: var(--unity-primary);

              .switch-slider {
                transform: translateX(16px);
              }
            }

            &:active .switch-slider {
              width: 18px;
            }
          }
        }

        .discount-display {
          display: flex;
          align-items: baseline;
          gap: 6px;

          .value-highlight {
            font-size: 0.98rem;
            font-weight: 800;
            color: var(--unity-primary);
          }

          .discount-kind-text {
            font-size: 0.74rem;
            font-weight: 600;
            color: var(--unity-text-muted);
          }
        }

        .title-en-tag {
          font-size: 0.72rem;
          color: #64748b;
          font-weight: 600;

          small {
            color: #94a3b8;
            font-weight: 800;
          }
        }

        .desc-line {
          margin: 0;
          padding-inline-end: 46px;
          font-size: 0.76rem;
          color: var(--unity-text-muted);
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .meta-tags-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 4px;

          .price-pill {
            display: inline-flex;
            align-items: baseline;
            gap: 6px;

            .current-price {
              font-size: 0.95rem;
              font-weight: 800;
              color: var(--unity-primary);
            }

            .old-price {
              font-size: 0.72rem;
              color: #94a3b8;
              text-decoration: line-through;
            }
          }

          .duration-simple,
          .expiry-simple {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 0.74rem;
            color: var(--unity-text-muted);
            font-weight: 600;

            .dot-sep {
              color: var(--unity-border);
              margin-inline-end: 2px;
            }

            i {
              font-size: 0.72rem;
              color: var(--unity-text-dim);
            }

            &.is-expired {
              color: #ef4444;

              i {
                color: #ef4444;
              }
            }
          }

          .tag-pill {
            font-size: 0.7rem;
            font-weight: 600;
            color: #475569;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 2px 7px;
            border-radius: 8px;
            display: inline-flex;
            align-items: center;
            gap: 4px;

            i {
              font-size: 0.68rem;
              color: #64748b;
            }

            &.is-expired {
              color: #ef4444;
              background: #fef2f2;
              border-color: #fecaca;

              i {
                color: #ef4444;
              }
            }
          }
        }
      }
    }

    .card-actions-bar {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      padding-top: 10px;
      border-top: 1px dashed var(--unity-border);

      &.offer-footer-bar {
        justify-content: space-between;
        gap: 10px;
      }

      .price-pill {
        display: inline-flex;
        align-items: baseline;
        gap: 6px;

        .current-price {
          font-size: 0.98rem;
          font-weight: 800;
          color: var(--unity-primary);
        }

        .old-price {
          font-size: 0.74rem;
          color: #94a3b8;
          text-decoration: line-through;
        }
      }

      .actions-group {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .action-pill {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        padding: 0;

        i {
          font-size: 0.88rem;
        }

        &.edit-btn {
          background: var(--unity-primary-light);
          color: var(--unity-primary);
          border: 1.5px solid var(--unity-primary-border);

          &:hover {
            background: var(--unity-primary-tint);
            border-color: var(--unity-primary-muted);
            color: var(--unity-primary-hover);
            transform: translateY(-1px);
          }
        }

        &.delete-btn {
          background: #fef2f2;
          color: #ef4444;
          border: 1.5px solid #fee2e2;

          &:hover:not(:disabled) {
            background: #fee2e2;
            border-color: #fca5a5;
            transform: translateY(-1px);
          }

          &:disabled,
          &.is-disabled {
            opacity: 0.45;
            cursor: not-allowed;
            pointer-events: none;
            background: var(--unity-surface-muted);
            color: var(--unity-text-dim);
            border-color: var(--unity-border);
          }
        }

        &:active {
          transform: scale(0.96);
        }
      }
    }
  }

  .empty-state-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 16px;
    text-align: center;
    color: var(--unity-text-muted);

    i {
      font-size: 2.2rem;
      color: var(--unity-border);
      margin-bottom: 12px;
    }

    h5 {
      margin: 0;
      font-size: 1rem;
      font-weight: 800;
      color: var(--unity-text-main);
    }

    p {
      margin: 6px 0 0;
      font-size: 0.8rem;
    }
  }
}
</style>

