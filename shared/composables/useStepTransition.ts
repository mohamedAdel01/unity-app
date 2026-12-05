import { ref, watch, type Ref } from 'vue';

export function useStepTransition(currentStep: Ref<number>) {
  const stepTransitionName = ref<'step-slide-forward' | 'step-slide-back'>('step-slide-forward');

  watch(currentStep, (next, prev) => {
    stepTransitionName.value = next < prev ? 'step-slide-back' : 'step-slide-forward';
  });

  return {
    stepTransitionName,
  };
}
