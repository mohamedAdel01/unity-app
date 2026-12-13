import { defineNuxtRouteMiddleware, navigateTo, abortNavigation } from '#app';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';

/**
 * Authentication Middleware:
 * Ensures the user has a valid session before accessing protected routes.
 * If not authenticated, opens the QuickLoginModal drawer without leaving the current context.
 */
export default defineNuxtRouteMiddleware((to, from) => {
  if (import.meta.server) return;

  const authStore = useAuthStore();
  authStore.initAuth();

  if (!authStore.isAuthenticated) {
    const bookingModal = useBookingModal();
    bookingModal.openQuickLogin({ redirect: to.fullPath });
    if (!from || from.fullPath === to.fullPath) {
      return navigateTo('/');
    }
    return abortNavigation();
  }
});

