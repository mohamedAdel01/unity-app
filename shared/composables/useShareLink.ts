import { useI18n } from './useI18n';
import { useAppToast } from './useAppToast';

export interface ShareTargetOptions {
  type: 'doctor' | 'examination' | 'prescription';
  id?: string | number;
  clinicId?: string | number | null;
  categoryId?: string | number | null;
  title: string;
  subtitle?: string;
}

const copyTextToClipboard = async (text: string): Promise<boolean> => {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  }
  return false;
};

export function useShareLink() {
  const { t } = useI18n();
  const toast = useAppToast();
  const config = useRuntimeConfig();

  const resolvePublicOrigin = () => {
    const siteUrl = String(config.public?.SITE_URL || 'https://unity-clinics.cyou').replace(/\/+$/, '');
    if (typeof window === 'undefined') return siteUrl;
    const origin = window.location.origin || '';
    if (
      !origin ||
      origin.startsWith('capacitor://') ||
      origin.startsWith('ionic://') ||
      origin.includes('localhost') ||
      origin.includes('127.0.0.1')
    ) {
      return siteUrl;
    }
    return origin.replace(/\/+$/, '');
  };

  const buildShareUrl = (options: ShareTargetOptions): string => {
    const origin = resolvePublicOrigin();
    if (options.type === 'prescription') {
      return `${origin}/patient/services?tab=services&prescription=1`;
    }
    const params = new URLSearchParams();
    if (options.type === 'doctor') {
      params.set('tab', 'doctors');
      params.set('doctor_id', String(options.id));
      if (options.clinicId) {
        params.set('clinic_id', String(options.clinicId));
      }
    } else {
      params.set('tab', 'services');
      params.set('examination_id', String(options.id));
      if (options.categoryId) {
        params.set('category_id', String(options.categoryId));
      }
    }
    return `${origin}/patient/services?${params.toString()}`;
  };

  const sharePromotionalLink = async (options: ShareTargetOptions) => {
    const url = buildShareUrl(options);
    const shareText = options.subtitle ? `${options.title} — ${options.subtitle}` : options.title;

    await copyTextToClipboard(url);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: options.title,
          text: shareText,
          url,
        });
        toast.success(t('Promotional link shared successfully!'));
        return url;
      } catch (err: any) {
        if (err?.name === 'AbortError') {
          return url;
        }
      }
    }

    toast.success(t('Promotional link copied and ready to share!'));
    return url;
  };

  return {
    buildShareUrl,
    sharePromotionalLink,
  };
}
