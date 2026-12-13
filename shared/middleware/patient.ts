import { defineNuxtRouteMiddleware, navigateTo, abortNavigation } from '#app';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';

/**
 * Patient Role Middleware:
 * Ensures the authenticated user has a patient account or administrative access.
 * If unauthenticated, opens the QuickLoginModal drawer.
 */
export default defineNuxtRouteMiddleware((to, from) => {
  if (import.meta.server) return;

  const authStore = useAuthStore();
  authStore.initAuth();

  // 1. Must be authenticated
  if (!authStore.isAuthenticated) {
    const bookingModal = useBookingModal();
    bookingModal.openQuickLogin({ redirect: to.fullPath });
    if (!from || from.fullPath === to.fullPath) {
      return navigateTo('/');
    }
    return abortNavigation();
  }

  // 2. Strictly redirect staff away from patient screens
  if (authStore.isAdmin) {
    return navigateTo('/admin');
  }
  if (authStore.isReceptionist) {
    return navigateTo('/admin/appointments');
  }

  // 3. Must be a patient
  if (!authStore.isPatient) {
    return navigateTo('/');
  }
});

