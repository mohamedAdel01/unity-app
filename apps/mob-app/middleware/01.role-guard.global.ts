import { defineNuxtRouteMiddleware, navigateTo } from '#app';
import { useAuthStore } from '@shared/stores/auth';
import { useBookingModal } from '@shared/composables/useBookingModal';

/**
 * 01.role-guard.global.ts
 * Enforces strict role routing across the entire application:
 * - Admin: strictly restricted to admin dashboard routes (/admin, /admin/*, /profile).
 *   Never allowed into patient screens (/, /services, /appointments, /records, etc.).
 *   Redirects automatically to /admin.
 * - Receptionist: strictly restricted to ONLY 3 pages:
 *   1. /admin/appointments (الحجوزات)
 *   2. /admin/patients (المرضى)
 *   3. /profile (حسابي)
 *   Never allowed into patient screens or general admin screens.
 *   Redirects automatically to /admin/appointments.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;

  const authStore = useAuthStore();
  authStore.initAuth();

  const path = to.path;

  // Strictly protect all /admin routes (Admin & Receptionist) for unauthenticated users and non-staff
  if (path.startsWith('/admin')) {
    if (!authStore.isAuthenticated) {
      useBookingModal().openQuickLogin({ redirect: to.fullPath });
      return navigateTo('/');
    }
    if (!authStore.isAdmin && !authStore.isReceptionist) {
      return navigateTo('/');
    }
  }

  if (!authStore.isAuthenticated) {
    return;
  }

  // Allow auth routes in case of logout / login
  if (path.startsWith('/auth')) {
    return;
  }

  // Mobile verification gate (Temporarily disabled per request)
  /*
  if (authStore.user?.role === 'patient' && authStore.user?.mobile_verified === false) {
    return navigateTo({
      path: '/auth/verify-mobile',
      query: { phone: authStore.user.phone || '' },
    });
  }
  */

  // 1. Receptionist restrictions
  if (authStore.isReceptionist) {
    const isAllowed = 
      path.startsWith('/admin/appointments') ||
      path.startsWith('/admin/patients') ||
      path === '/profile';

    if (!isAllowed) {
      return navigateTo('/admin/appointments');
    }
    return;
  }

  // 2. Admin restrictions (Never allow patient interface at all!)
  if (authStore.isAdmin) {
    const isAllowed = 
      path.startsWith('/admin') ||
      path === '/profile';

    if (!isAllowed) {
      return navigateTo('/admin');
    }
    return;
  }
});
