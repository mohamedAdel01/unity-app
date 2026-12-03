import { defineEventHandler, getHeader, sendRedirect } from 'h3';

const APP_LINKS = {
  ios: 'https://apps.apple.com/eg/app/unity-clinics/id6834445235?l=ar',
  // Temporary Android PWA install URL until Google Play Store release is live
  android: '/?install=1',
} as const;

export default defineEventHandler(async (event) => {
  const userAgent = (getHeader(event, 'user-agent') || '').toLowerCase();

  // iPadOS sends "macintosh" but pairs it with "mobile"
  const isIOS =
    userAgent.includes('iphone') ||
    userAgent.includes('ipad') ||
    userAgent.includes('ipod') ||
    (userAgent.includes('macintosh') && userAgent.includes('mobile'));

  if (isIOS) {
    return sendRedirect(event, APP_LINKS.ios, 302);
  }

  // Android & fallback (desktop/unknown) -> temporary PWA install flow
  return sendRedirect(event, APP_LINKS.android, 302);
});
