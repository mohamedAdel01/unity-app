import { defineNuxtRouteMiddleware, navigateTo, abortNavigation } from '#app';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';

/**
 * Doctor Role Middleware:
 * Strictly restricts route access to registered medical doctors.
 * 1. If unauthenticated -> opens QuickLoginModal drawer on '/'.
 * 2. If authenticated as non-doctor -> aborts with 403 or redirects to home.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;

  const authStore = useAuthStore();
  authStore.initAuth();

  // 1. Must be authenticated
  if (!authStore.isAuthenticated) {
    useBookingModal().openQuickLogin({ redirect: to.fullPath });
    return navigateTo('/');
  }

  // 2. Must be a doctor
  if (!authStore.isDoctor && !authStore.isAdmin) {
    return abortNavigation({
      statusCode: 403,
      statusMessage: 'Access Denied: Doctor credentials required.',
    });
  }
});

