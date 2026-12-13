import { defineNuxtRouteMiddleware, navigateTo, abortNavigation } from '#app';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';

/**
 * Admin / Receptionist Role Middleware:
 * Restricts route access to users with role 'admin' or 'receptionist'.
 * 1. If unauthenticated -> opens QuickLoginModal drawer on '/'.
 * 2. If authenticated as non-admin / non-receptionist -> aborts with 403 Forbidden.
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

  // 2. Must be an admin or receptionist
  if (!authStore.isAdmin && !authStore.isReceptionist) {
    return abortNavigation({
      statusCode: 403,
      statusMessage: 'Access Denied: Admin or Receptionist privileges required.',
    });
  }
});

