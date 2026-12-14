<template>
  <Transition name="fab-pop">
    <div v-if="isChatbotEnabled && !hideButton && !isOpen" class="chatbot-fab-wrap">
    <button
      type="button"
      class="chatbot-fab-btn"
      :title="t('Doctor Bot')"
      :aria-label="t('Doctor Bot')"
      @click="openChat"
    >
      <!-- Doctor Robot SVG Icon -->
      <svg viewBox="0 0 36 36" class="doctor-bot-svg is-fab" fill="none" aria-hidden="true">
        <!-- Antenna -->
        <line x1="18" y1="3" x2="18" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <circle cx="18" cy="2.5" r="1.8" fill="currentColor" />
        <!-- Medical Cap / Head Mirror -->
        <rect x="13" y="6.5" width="10" height="4" rx="2" fill="#ffffff" fill-opacity="0.95" />
        <path d="M18 7.4v2.2M16.9 8.5h2.2" stroke="var(--unity-primary)" stroke-width="1.3" stroke-linecap="round" />
        <!-- Robot Head -->
        <rect x="8" y="10" width="20" height="14" rx="5.5" fill="#ffffff" fill-opacity="0.96" />
        <!-- Visor / Eyes -->
        <rect x="10.8" y="13.2" width="14.4" height="6.8" rx="3.4" fill="var(--unity-primary)" />
        <circle cx="15" cy="16.6" r="1.4" fill="#ffffff" />
        <circle cx="21" cy="16.6" r="1.4" fill="#ffffff" />
        <!-- Smile -->
        <path d="M15.8 21.5c1.2.8 3.2.8 4.4 0" stroke="var(--unity-primary)" stroke-width="1.3" stroke-linecap="round" />
        <!-- Doctor Coat Collar + Stethoscope -->
        <path d="M11 25.5c0 3.2 3.1 5.5 7 5.5s7-2.3 7-5.5" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" />
        <circle cx="18" cy="31.2" r="2" fill="#ffffff" />
      </svg>
    </button>
    </div>
  </Transition>

  <Teleport to="body">
    <Transition name="chatbot-sheet-anim">
      <div v-if="isOpen" class="chatbot-backdrop" :dir="isRtl ? 'rtl' : 'ltr'" @click="closeChat">
      <div class="chatbot-sheet" @click.stop>
        <!-- Header -->
        <div class="chatbot-header">
          <div class="header-brand">
            <div class="bot-avatar">
              <!-- Doctor Robot SVG Icon -->
              <svg viewBox="0 0 36 36" class="doctor-bot-svg" fill="none" aria-hidden="true">
                <line x1="18" y1="3" x2="18" y2="7" stroke="var(--unity-primary)" stroke-width="2" stroke-linecap="round" />
                <circle cx="18" cy="2.5" r="1.8" fill="var(--unity-primary)" />
                <rect x="13" y="6.5" width="10" height="4" rx="2" fill="var(--unity-primary)" />
                <path d="M18 7.4v2.2M16.9 8.5h2.2" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" />
                <rect x="8" y="10" width="20" height="14" rx="5.5" fill="var(--unity-primary)" />
                <rect x="10.8" y="13.2" width="14.4" height="6.8" rx="3.4" fill="#ffffff" />
                <circle cx="15" cy="16.6" r="1.4" fill="var(--unity-primary)" />
                <circle cx="21" cy="16.6" r="1.4" fill="var(--unity-primary)" />
                <path d="M15.8 21.5c1.2.8 3.2.8 4.4 0" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" />
                <path d="M11 25.5c0 3.2 3.1 5.5 7 5.5s7-2.3 7-5.5" stroke="var(--unity-primary)" stroke-width="1.9" stroke-linecap="round" />
                <circle cx="18" cy="31.2" r="2" fill="var(--unity-primary)" />
              </svg>
              <span class="bot-online-dot"></span>
            </div>
            <div class="bot-meta">
              <h4>{{ t('Doctor Bot') }}</h4>
              <p>{{ t('Guidance only — not a medical diagnosis') }}</p>
            </div>
          </div>

          <div class="header-actions">
            <button
              type="button"
              class="header-icon-btn"
              :title="t('New Chat')"
              :aria-label="t('New Chat')"
              @click="resetChat"
            >
              <i class="pi pi-refresh"></i>
            </button>
            <button
              type="button"
              class="header-icon-btn"
              :title="t('Close')"
              :aria-label="t('Close')"
              @click="closeChat"
            >
              <i class="pi pi-times"></i>
            </button>
          </div>
        </div>

        <!-- Scrollable Messages Body -->
        <div ref="messagesRef" class="chatbot-messages">
          <div
            v-for="(msg, idx) in messages"
            :key="idx"
            class="chat-msg-row"
            :class="msg.role === 'user' ? 'is-user' : 'is-bot'"
          >
            <div class="msg-bubble">
              <p class="msg-text">{{ msg.text }}</p>
            </div>

            <!-- Interactive Action Cards (Doctors / Examinations / Offers) -->
            <div v-if="msg.cards && msg.cards.length" class="msg-cards-list">
              <div
                v-for="card in msg.cards"
                :key="`${card.kind}-${card.id}`"
                class="chat-result-card"
              >
                <div class="card-main">
                  <div class="card-kind-icon" :class="`kind-${card.kind}`">
                    <i
                      class="pi"
                      :class="card.kind === 'doctor' ? 'pi-user' : card.kind === 'offer' ? 'pi-gift' : card.kind === 'prescription' ? 'pi-file-edit' : 'pi-heart'"
                    ></i>
                  </div>
                  <div class="card-info">
                    <h5>{{ getCardTitle(card) }}</h5>
                    <span v-if="getCardSubtitle(card)" class="card-sub">{{ getCardSubtitle(card) }}</span>
                    <span v-if="getCardPrice(card) !== null" class="card-price">
                      {{ getCardPrice(card) }} {{ t('EGP') }}
                    </span>
                  </div>
                </div>

                <button type="button" class="btn-card-book" @click="onBookCard(card)">
                  <span>{{ card.kind === 'prescription' ? t('Upload Prescription') : t('Book Now') }}</span>
                  <i :class="isRtl ? 'pi pi-arrow-left' : 'pi pi-arrow-right'"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div v-if="isSending" class="chat-msg-row is-bot">
            <div class="msg-bubble is-typing">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>

          <!-- Starter Quick Prompts (shown when only welcome message exists) -->
          <div v-if="messages.length <= 1 && !isSending" class="quick-prompts-wrap">
            <button
              v-for="prompt in starterPrompts"
              :key="prompt.text"
              type="button"
              class="quick-prompt-chip"
              @click="sendQuickPrompt(prompt.text)"
            >
              <i class="pi" :class="prompt.icon"></i>
              <span>{{ prompt.text }}</span>
            </button>
          </div>
        </div>

        <!-- Input Footer -->
        <form class="chatbot-footer" @submit.prevent="handleSubmit">
          <textarea
            ref="inputRef"
            v-model="draftMessage"
            rows="1"
            class="chat-input"
            :placeholder="t('Type your message...')"
            :disabled="isSending"
            maxlength="500"
            autocomplete="off"
            autocorrect="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-bwignore="true"
            @input="autoResizeInput"
            @keydown.enter.exact.prevent="handleSubmit"
          />
          <button
            type="submit"
            class="btn-send"
            :disabled="isSending || !draftMessage.trim()"
            :aria-label="t('Send')"
          >
            <i :class="isSending ? 'pi pi-spin pi-spinner' : 'pi pi-send'"></i>
          </button>
        </form>
      </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// 1. Setup & Imports (Imports, defineProps, defineEmits, definePageMeta, Composables, Stores)
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from '@shared/composables/useI18n';
import { useUnityApi } from '@shared/composables/useUnityApi';
import { useBookingModal } from '@shared/composables/useBookingModal';
import { useModalState } from '@shared/composables/useModalState';

interface ChatCard {
  kind: 'doctor' | 'examination' | 'offer' | 'prescription';
  id: number | string;
  consultationType?: 'clinic' | 'online' | 'home';
  payload: any;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  cards?: ChatCard[];
}

defineProps<{
  hideButton?: boolean;
}>();

const router = useRouter();
const { t, isRtl, locale } = useI18n();
const { apiRequest } = useUnityApi();
const { openBookingFlow } = useBookingModal();
const { registerModalOpen, registerModalClose } = useModalState();

// 2. Data (refs, reactive state)
const isOpen = ref(false);
const isChatbotEnabled = ref(false);
const isSending = ref(false);
const draftMessage = ref('');
const messagesRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLTextAreaElement | null>(null);
const messages = ref<ChatMessage[]>([]);

// 3. Computed (computed properties)
const starterPrompts = computed(() => [
  { icon: 'pi-calendar', text: t('I want to book a clinic appointment') },
  { icon: 'pi-video', text: t('Online consultation') },
  { icon: 'pi-heart', text: t('Lab tests and radiology prices') },
  { icon: 'pi-gift', text: t('What offers are available today?') },
]);

// 4. Methods (functions, handlers)
const initWelcomeIfEmpty = () => {
  if (messages.value.length === 0) {
    messages.value = [
      {
        role: 'assistant',
        text: t('Hello! How can I help you today? Tell me what you need or which specialty you are looking for.'),
      },
    ];
  }
};

const scrollToBottom = async () => {
  await nextTick();
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
  }
};

const openChat = () => {
  initWelcomeIfEmpty();
  isOpen.value = true;
};

const closeChat = () => {
  isOpen.value = false;
};

const autoResizeInput = () => {
  const el = inputRef.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
};

const resetInputHeight = () => {
  if (inputRef.value) {
    inputRef.value.style.height = '44px';
  }
};

const resetChat = () => {
  messages.value = [];
  initWelcomeIfEmpty();
  draftMessage.value = '';
  resetInputHeight();
};

const CHATBOT_STATUS = async () => {
  try {
    const res = await apiRequest({ service: 'CHATBOT_STATUS' });
    isChatbotEnabled.value = Boolean(res?.status && res?.data?.enabled);
  } catch (_) {
    isChatbotEnabled.value = false;
  }
};

const CHATBOT_MESSAGE = async (text: string) => {
  const cleanText = text.trim();
  if (!cleanText || isSending.value) return;

  const history = messages.value
    .slice(1)
    .slice(-10)
    .map((m) => ({ role: m.role, text: m.text }));

  messages.value.push({ role: 'user', text: cleanText });
  draftMessage.value = '';
  resetInputHeight();
  isSending.value = true;
  await scrollToBottom();

  try {
    const res = await apiRequest({
      service: 'CHATBOT_MESSAGE',
      payload: {
        message: cleanText,
        locale: locale.value,
        history,
      },
    });

    if (res?.status && res?.data?.reply) {
      messages.value.push({
        role: 'assistant',
        text: res.data.reply,
        cards: Array.isArray(res.data.cards) ? res.data.cards : [],
      });
    } else {
      messages.value.push({
        role: 'assistant',
        text: res?.message || t('Sorry, something went wrong. Please try again.'),
      });
    }
  } catch (_) {
    messages.value.push({
      role: 'assistant',
      text: t('Sorry, something went wrong. Please try again.'),
    });
  } finally {
    isSending.value = false;
    await scrollToBottom();
  }
};

const handleSubmit = () => {
  CHATBOT_MESSAGE(draftMessage.value);
};

const sendQuickPrompt = (prompt: string) => {
  CHATBOT_MESSAGE(prompt);
};

const getCardTitle = (card: ChatCard) => {
  if (card.kind === 'prescription') {
    return t('Upload Prescription & Book Tests');
  }
  const p = card.payload || {};
  if (card.kind === 'offer') {
    return isRtl.value ? (p.title_ar || p.title_en || p.title || '') : (p.title_en || p.title_ar || p.title || '');
  }
  return isRtl.value ? (p.name_ar || p.name_en || p.name || '') : (p.name_en || p.name_ar || p.name || '');
};

const getCardSubtitle = (card: ChatCard) => {
  if (card.kind === 'prescription') {
    return t('Send your prescription photo and we will arrange everything for you');
  }
  const p = card.payload || {};
  if (card.kind === 'doctor') {
    return isRtl.value ? (p.clinic?.name_ar || p.clinic?.name_en || '') : (p.clinic?.name_en || p.clinic?.name_ar || '');
  }
  if (card.kind === 'examination') {
    return isRtl.value ? (p.category?.name_ar || p.category?.name_en || '') : (p.category?.name_en || p.category?.name_ar || '');
  }
  return '';
};

const getCardPrice = (card: ChatCard): number | null => {
  if (card.kind === 'prescription') return null;
  const p = card.payload || {};
  if (card.kind === 'doctor') {
    const fees = p.doctor_fee || {};
    const cType = card.consultationType || 'clinic';
    const raw = fees[`${cType}_consultation_price`] ?? fees.clinic_consultation_price;
    return raw !== undefined && raw !== null ? Number(raw) : null;
  }
  return p.price !== undefined && p.price !== null ? Number(p.price) : null;
};

const onBookCard = (card: ChatCard) => {
  closeChat();
  if (card.kind === 'prescription') {
    router.push('/prescription');
    return;
  }
  if (card.kind === 'doctor') {
    openBookingFlow({
      doctor: card.payload,
      type: 'consultation',
      consultationType: card.consultationType || 'clinic',
    });
    return;
  }
  openBookingFlow({
    examination: card.payload,
    type: 'examination',
  });
};

// 5. Watches (watch, watchEffect)
watch(isOpen, (open) => {
  if (open) {
    registerModalOpen();
    scrollToBottom();
  } else {
    registerModalClose();
  }
});

// 6. Hooks (onMounted, onUnmounted, etc.)
onMounted(() => {
  CHATBOT_STATUS();
});

onUnmounted(() => {
  if (isOpen.value) {
    registerModalClose();
  }
});

// 7. Meta (useHead, useSeoMeta)
</script>

<style scoped lang="scss">
.chatbot-fab-wrap {
  position: absolute;
  bottom: calc(max(14px, env(safe-area-inset-bottom, 14px)) + 78px);
  inset-inline-start: 16px;
  z-index: 60;
  pointer-events: auto;
}

.chatbot-fab-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  background: linear-gradient(135deg, var(--unity-primary) 0%, var(--unity-accent) 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(var(--unity-primary-rgb), 0.38);
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  .doctor-bot-svg {
    width: 30px;
    height: 30px;
    display: block;
  }

  &:hover {
    transform: translateY(-2px) scale(1.05);
    box-shadow: 0 12px 28px rgba(var(--unity-primary-rgb), 0.45);
  }

  &:active {
    transform: scale(0.95);
  }
}

.chatbot-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 12px;
}

.chatbot-sheet {
  width: 100%;
  max-width: 440px;
  height: 82dvh;
  max-height: 92dvh;
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 22px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chatbot-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 15px;
  border-bottom: 1px solid var(--unity-border);
  background: linear-gradient(180deg, rgba(var(--unity-primary-rgb), 0.06) 0%, var(--unity-surface) 100%);
  flex-shrink: 0;

  .header-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;

    .bot-avatar {
      position: relative;
      width: 40px;
      height: 40px;
      border-radius: 13px;
      background: var(--unity-primary-light);
      border: 1.5px solid var(--unity-primary-tint);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .doctor-bot-svg {
        width: 28px;
        height: 28px;
        display: block;
      }

      .bot-online-dot {
        position: absolute;
        bottom: -2px;
        inset-inline-end: -2px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #22c55e;
        border: 2px solid var(--unity-surface);
      }
    }

    .bot-meta {
      min-width: 0;

      h4 {
        margin: 0;
        font-size: 0.88rem;
        font-weight: 700;
        color: var(--unity-text-main);
      }

      p {
        margin: 2px 0 0;
        font-size: 0.68rem;
        color: var(--unity-text-muted);
      }
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;

    .header-icon-btn {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      border: 1px solid var(--unity-border);
      background: var(--unity-bg);
      color: var(--unity-text-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.84rem;
      cursor: pointer;

      &:hover {
        color: var(--unity-primary);
        border-color: var(--unity-primary-tint);
      }
    }
  }
}

.chatbot-messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--unity-bg);
}

.chat-msg-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 88%;

  &.is-user {
    align-self: flex-end;

    .msg-bubble {
      background: var(--unity-primary);
      color: #ffffff;
      border-bottom-inline-end-radius: 4px;
    }
  }

  &.is-bot {
    align-self: flex-start;

    .msg-bubble {
      background: var(--unity-surface);
      color: var(--unity-text-main);
      border: 1px solid var(--unity-border);
      border-bottom-inline-start-radius: 4px;
    }
  }

  .msg-bubble {
    padding: 10px 14px;
    border-radius: 16px;
    font-size: 0.82rem;
    line-height: 1.55;
    white-space: pre-line;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);

    .msg-text {
      margin: 0;
    }

    &.is-typing {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 10px 14px;

      .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--unity-text-muted);
        animation: botBounce 1.2s infinite ease-in-out;

        &:nth-child(2) { animation-delay: 0.2s; }
        &:nth-child(3) { animation-delay: 0.4s; }
      }
    }
  }
}

.msg-cards-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chat-result-card {
  background: var(--unity-surface);
  border: 1px solid var(--unity-border);
  border-radius: 14px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  .card-main {
    display: flex;
    align-items: center;
    gap: 10px;

    .card-kind-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--unity-primary-light);
      color: var(--unity-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.9rem;
      flex-shrink: 0;
    }

    .card-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;

      h5 {
        margin: 0;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--unity-text-main);
      }

      .card-sub {
        font-size: 0.72rem;
        color: var(--unity-text-muted);
      }

      .card-price {
        font-size: 0.76rem;
        font-weight: 700;
        color: var(--unity-primary);
      }
    }
  }

  .btn-card-book {
    height: 32px;
    border-radius: 10px;
    border: none;
    background: var(--unity-primary-light);
    color: var(--unity-primary);
    font-size: 0.76rem;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background: var(--unity-primary-tint);
    }
  }
}

.quick-prompts-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 4px;

  .quick-prompt-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid var(--unity-primary-tint);
    background: var(--unity-surface);
    color: var(--unity-text-main);
    border-radius: 999px;
    padding: 7px 12px;
    font-size: 0.74rem;
    font-weight: 500;
    cursor: pointer;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
    transition: all 0.2s ease;

    i {
      font-size: 0.74rem;
      color: var(--unity-primary);
    }

    &:hover {
      background: var(--unity-primary-light);
      border-color: var(--unity-primary);
      color: var(--unity-primary);
    }
  }
}

.chatbot-footer {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 10px 12px calc(env(safe-area-inset-bottom, 0px) + 12px);
  border-top: 1px solid var(--unity-border);
  background: var(--unity-surface);
  flex-shrink: 0;

  .chat-input {
    flex: 1;
    min-width: 0;
    height: 44px;
    min-height: 44px;
    max-height: 120px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1.5px solid var(--unity-border);
    background: var(--unity-bg);
    color: var(--unity-text-main);
    font-size: 0.86rem;
    line-height: 1.45;
    font-family: inherit;
    outline: none;
    resize: none;
    overflow-y: auto;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &::placeholder {
      color: var(--unity-text-dim);
      font-size: 0.82rem;
    }

    &:focus {
      border-color: var(--unity-primary);
      background: var(--unity-surface);
      box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.12);
    }
  }

  .btn-send {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    border: none;
    background: var(--unity-primary);
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    cursor: pointer;
    flex-shrink: 0;
    transition: opacity 0.2s ease;

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

@keyframes botBounce {
  0%, 80%, 100% { transform: scale(0.7); opacity: 0.5; }
  40% { transform: scale(1); opacity: 1; }
}

.fab-pop-enter-active,
.fab-pop-leave-active {
  transition: opacity 0.22s ease, transform 0.26s cubic-bezier(0.16, 1, 0.3, 1);
}

.fab-pop-enter-from,
.fab-pop-leave-to {
  opacity: 0;
  transform: scale(0.75) translateY(8px);
}

.chatbot-sheet-anim-enter-active {
  transition: opacity 0.24s ease;

  .chatbot-sheet {
    transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.26s ease;
  }
}

.chatbot-sheet-anim-leave-active {
  transition: opacity 0.2s ease;

  .chatbot-sheet {
    transition: transform 0.22s cubic-bezier(0.4, 0, 1, 1), opacity 0.18s ease;
  }
}

.chatbot-sheet-anim-enter-from,
.chatbot-sheet-anim-leave-to {
  opacity: 0;

  .chatbot-sheet {
    opacity: 0;
    transform: translateY(36px) scale(0.96);
  }
}
</style>
