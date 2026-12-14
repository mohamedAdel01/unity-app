<template>
  <section v-if="offers.length > 0 || loading" class="today-offers-section">
    <div class="section-header">
      <div class="header-texts">
        <h4>{{ t("Today's Special Offers") }}</h4>
        <p>{{ t('Limited Time Offers') }}</p>
      </div>
      <NuxtLink to="/patient/offers" class="see-all-link">
        {{ t('View All') }}
        <i :class="isRtl ? 'pi pi-angle-left' : 'pi pi-angle-right'"></i>
      </NuxtLink>
    </div>

    <!-- Offers Horizontal Carousel -->
    <div class="offers-carousel" :class="{ 'is-single': offers.length === 1 }">
      <div 
        v-for="offer in offers" 
        :key="offer.id" 
        class="offer-card"
        @click="bookOffer(offer)"
      >
        <!-- Soft Gradient Background Image Layer (fades smoothly under text) -->
        <div class="offer-image-box" :class="{ 'is-ltr': !isRtl }">
          <template v-if="resolveImageUrl(offer.image) && !failedImages.has(offer.id)">
            <div v-if="!loadedImages.has(offer.id)" class="offer-img-shimmer"></div>
            <img 
              :src="resolveImageUrl(offer.image)" 
              :alt="offer.title" 
              class="offer-img" 
              :class="{ 'is-loaded': loadedImages.has(offer.id) }"
              loading="lazy" 
              @load="loadedImages.add(offer.id)"
              @error="failedImages.add(offer.id)"
            />
          </template>
          <div v-else class="offer-img-placeholder">
            <i class="pi pi-gift placeholder-icon"></i>
          </div>
          <div class="image-soft-veil"></div>
        </div>

        <!-- Discount Pill Badge -->
        <div v-if="offer.discountPercent" class="discount-tag">
          <span>-{{ offer.discountPercent }}%</span>
        </div>

        <!-- Foreground Content: Title, Description, Prices & Pill CTA -->
        <div class="offer-body">
          <div class="offer-info-top">
            <h5>{{ offer.title }}</h5>
            <p v-if="offer.description">{{ offer.description }}</p>
            <span v-if="offer.expiresAt" class="offer-expiry-line">
              <i class="pi pi-calendar"></i>
              <span>{{ t('Valid until') }} {{ offer.expiresAt }}</span>
            </span>
          </div>

          <div class="offer-footer-row">
            <div class="pricing-row">
              <span class="current-price">{{ offer.price }} {{ t('EGP') }}</span>
              <span v-if="offer.originalPrice" class="original-price">{{ offer.originalPrice }} {{ t('EGP') }}</span>
            </div>

            <button type="button" class="btn-book-offer" @click.stop="bookOffer(offer)">
              <span>{{ t('Book Offer') }}</span>
              <i :class="isRtl ? 'pi pi-angle-left' : 'pi pi-angle-right'"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, onMounted } from 'vue';
import { useI18n } from '@shared/composables/useI18n';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useUnityApi } from '@shared/composables/useUnityApi';

const { t, isRtl, resolveI18n } = useI18n();
const bookingModal = useBookingModal();
const api = useUnityApi();

// 2. Data (refs, reactive state)
const offers = useState<any[]>('home_today_offers', () => []);
const hasLoadedOffers = useState<boolean>('home_offers_loaded', () => false);
const loading = ref(!hasLoadedOffers.value);
const failedImages = ref(new Set<string | number>());
const loadedImages = ref(new Set<string | number>());

// 3. Computed (computed properties)

// 4. Methods (functions, handlers)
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

const OFFERS = async () => {
  try {
    if (!hasLoadedOffers.value) {
      loading.value = true;
    }
    const res = await api.apiRequest({ service: 'OFFERS' });
    const raw = Array.isArray(res?.data) ? res.data : (res?.data?.items || []);
    if (raw.length > 0) {
      offers.value = raw.map((o: any) => ({
        id: o.id,
        title: isRtl.value ? o.title_ar : o.title_en,
        description: isRtl.value ? o.description_ar : o.description_en,
        image: o.image,
        price: Number(o.price),
        originalPrice: o.original_price ? Number(o.original_price) : null,
        expiresAt: o.expires_at ? new Date(o.expires_at).toISOString().split('T')[0] : null,
        discountPercent: o.original_price && Number(o.original_price) > Number(o.price) ? Math.round(((Number(o.original_price) - Number(o.price)) / Number(o.original_price)) * 100) : null,
      }));
    } else {
      offers.value = [];
    }
    hasLoadedOffers.value = true;
  } catch (err) {
    if (!hasLoadedOffers.value) {
      offers.value = [];
    }
  } finally {
    loading.value = false;
  }
};

const bookOffer = (offer: any) => {
  bookingModal.openBookingFlow({
    service: {
      id: offer.id,
      name: offer.title,
      price: offer.price,
      is_offer: true,
    },
  });
};

// 5. Watches (watch, watchEffect)

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  OFFERS();
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.today-offers-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  margin: 6px 0 12px;

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .header-texts {
      h4 {
        margin: 0;
        font-size: 0.86rem;
        font-weight: 700;
        color: var(--unity-text-main);
        opacity: 0.9;
        line-height: 1.3;
      }

      p {
        margin: 1px 0 0;
        font-size: 0.67rem;
        color: var(--unity-text-muted);
      }
    }

    .see-all-link {
      font-size: 0.68rem;
      font-weight: 500;
      color: var(--unity-primary);
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      opacity: 0.88;
      padding: 2px 4px;
      border-radius: 6px;
      transition: all 0.2s;

      i {
        font-size: 0.58rem;
      }

      &:hover {
        opacity: 1;
        background: var(--unity-primary-light);
      }
    }
  }

  .offers-carousel {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    scroll-snap-type: x mandatory;
    padding-block: 4px 10px;
    width: 100%;

    &::-webkit-scrollbar {
      display: none;
    }

    &.is-single {
      overflow-x: visible;

      .offer-card {
        width: 100%;
      }
    }

    .offer-card {
      position: relative;
      width: 90%;
      flex-shrink: 0;
      scroll-snap-align: start;
      background: var(--unity-surface);
      border: 1.5px solid var(--unity-border);
      border-radius: 22px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 148px;
      box-shadow: var(--unity-shadow-subtle);
      cursor: pointer;
      transition: all 0.22s ease;

      &:hover {
        border-color: rgba(var(--unity-primary-rgb), 0.35);
        box-shadow: var(--unity-shadow-card);
      }

      &:active {
        transform: scale(0.99);
      }

      .offer-image-box {
        position: absolute;
        inset-block: 0;
        inset-inline-end: 0;
        width: 62%;
        pointer-events: none;
        z-index: 1;
        overflow: hidden;

        .offer-img-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            rgba(var(--unity-primary-rgb), 0.06) 25%,
            rgba(var(--unity-primary-rgb), 0.14) 50%,
            rgba(var(--unity-primary-rgb), 0.06) 75%
          );
          background-size: 200% 100%;
          animation: offerImgShimmer 1.3s ease-in-out infinite;
        }

        .offer-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0;
          filter: saturate(0.95) contrast(0.98);
          transition: transform 0.4s ease, opacity 0.3s ease;
          -webkit-mask-image: linear-gradient(to left, transparent 0%, rgba(0, 0, 0, 0.16) 24%, rgba(0, 0, 0, 0.62) 56%, rgba(0, 0, 0, 1) 100%);
          mask-image: linear-gradient(to left, transparent 0%, rgba(0, 0, 0, 0.16) 24%, rgba(0, 0, 0, 0.62) 56%, rgba(0, 0, 0, 1) 100%);

          &.is-loaded {
            opacity: 0.9;

            :global([data-theme='dark']) &,
            :global(html.dark) & {
              opacity: 0.78;
            }
          }
        }

        &.is-ltr .offer-img {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.16) 24%, rgba(0, 0, 0, 0.62) 56%, rgba(0, 0, 0, 1) 100%);
          mask-image: linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.16) 24%, rgba(0, 0, 0, 0.62) 56%, rgba(0, 0, 0, 1) 100%);
        }

        .offer-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 30% 50%, rgba(var(--unity-primary-rgb), 0.14) 0%, transparent 72%);

          .placeholder-icon {
            font-size: 2.4rem;
            color: var(--unity-primary);
            opacity: 0.25;
          }
        }

        .image-soft-veil {
          position: absolute;
          inset: 0;
          background: linear-gradient(to right, transparent 52%, var(--unity-surface) 98%);
          pointer-events: none;
        }

        &.is-ltr .image-soft-veil {
          background: linear-gradient(to left, transparent 52%, var(--unity-surface) 98%);
        }
      }

      .discount-tag {
        position: absolute;
        top: 12px;
        inset-inline-end: 12px;
        z-index: 3;
        background: #ef4444;
        color: #ffffff;
        border: 1.5px solid rgba(255, 255, 255, 0.85);
        font-size: 0.74rem;
        font-weight: 800;
        padding: 3px 10px;
        border-radius: 999px;
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.35);

        span {
          display: inline-block;
          direction: ltr;
        }
      }

      .offer-body {
        position: relative;
        z-index: 2;
        padding: 16px 16px 14px;
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        justify-content: space-between;
        gap: 14px;

        .offer-info-top {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-width: 72%;

          .offer-expiry-line {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 0.68rem;
            font-weight: 600;
            color: var(--unity-primary);
            margin-top: 2px;

            i {
              font-size: 0.66rem;
            }
          }

          h5 {
            margin: 0;
            font-size: 0.95rem;
            font-weight: 800;
            color: var(--unity-text-main);
            line-height: 1.35;
          }

          p {
            margin: 0;
            font-size: 0.74rem;
            color: var(--unity-text-muted);
            line-height: 1.45;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        }

        .offer-footer-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;

          .pricing-row {
            display: flex;
            align-items: baseline;
            gap: 8px;

            .current-price {
              font-size: 0.96rem;
              font-weight: 800;
              color: var(--unity-primary);
              line-height: 1.1;
            }

            .original-price {
              font-size: 0.74rem;
              color: var(--unity-text-dim);
              text-decoration: line-through;
              font-weight: 600;
            }
          }

          .btn-book-offer {
            background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
            color: #ffffff;
            border: none;
            padding: 8px 16px;
            border-radius: 999px;
            font-size: 0.76rem;
            font-weight: 700;
            white-space: nowrap;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            box-shadow: 0 4px 12px rgba(var(--unity-primary-rgb), 0.24);
            transition: all 0.2s ease;

            i {
              font-size: 0.72rem;
            }

            &:hover {
              filter: brightness(1.05);
            }

            &:active {
              transform: scale(0.97);
            }
          }
        }
      }
    }
  }
}

@keyframes offerImgShimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
