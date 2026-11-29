import { ref } from 'vue';

const ONBOARDING_STORAGE_KEY = 'unity_onboarding_completed';
const isOnboardingCompleted = ref(false);
const initialized = ref(false);

export function useOnboarding() {
  const initOnboarding = () => {
    if (initialized.value) return;
    if (typeof window !== 'undefined') {
      isOnboardingCompleted.value = localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
    }
    initialized.value = true;
  };

  const completeOnboarding = () => {
    isOnboardingCompleted.value = true;
    initialized.value = true;
    if (typeof window !== 'undefined') {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    }
  };

  return {
    isOnboardingCompleted,
    initOnboarding,
    completeOnboarding,
  };
}
