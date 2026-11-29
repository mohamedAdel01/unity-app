export interface ExaminationCategoryIconOption {
  key: string;
  short_ar: string;
  short_en: string;
  label_ar: string;
  label_en: string;
}

export const EXAMINATION_CATEGORY_ICONS: ExaminationCategoryIconOption[] = [
  { key: 'blood-tests', short_ar: 'تحاليل الدم', short_en: 'Blood', label_ar: 'تحاليل الدم', label_en: 'Blood Tests' },
  { key: 'dermatology-aesthetic', short_ar: 'الجلدية', short_en: 'Derma', label_ar: 'خدمات الجلدية والتجميل', label_en: 'Dermatology & Aesthetic' },
  { key: 'dentistry-services', short_ar: 'الأسنان', short_en: 'Dental', label_ar: 'خدمات الأسنان', label_en: 'Dentistry Services' },
  { key: 'physiotherapy-rehab', short_ar: 'علاج طبيعي', short_en: 'Physio', label_ar: 'خدمات العلاج الطبيعي والتأهيل', label_en: 'Physiotherapy & Rehab' },
  { key: 'nutrition-weight-loss', short_ar: 'التغذية', short_en: 'Nutrition', label_ar: 'خدمات التغذية وعلاج السمنة', label_en: 'Nutrition & Weight Loss' },
  { key: 'radiology-services', short_ar: 'الأشعة', short_en: 'Radiology', label_ar: 'خدمات الأشعة', label_en: 'Radiology Services' },
];

export const getExaminationCategoryIconSrc = (icon?: string | null): string | null => {
  if (!icon || typeof icon !== 'string') return null;
  const trimmed = icon.trim();
  if (!trimmed || trimmed.startsWith('pi ') || trimmed.startsWith('pi-')) return null;
  const clean = trimmed.replace(/\.svg$/i, '');
  return `/images/examinations/${clean}.svg`;
};
