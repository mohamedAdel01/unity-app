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
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore();
  authStore.initAuth();

  const path = to.path;

  // Web portal does not include Admin/Receptionist dashboard
  if (path.startsWith('/admin')) {
    return navigateTo('/');
  }

  if (!authStore.isAuthenticated) {
    return;
  }

  // Allow auth routes in case of logout / login
  if (path.startsWith('/auth')) {
    return;
  }

  // Block any cached Admin / Receptionist session on Web
  if (authStore.isAdmin || authStore.isReceptionist) {
    await authStore.logout();
    useBookingModal().openQuickLogin();
    return navigateTo('/');
  }
});
