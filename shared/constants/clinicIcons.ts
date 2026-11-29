export interface ClinicIconOption {
  key: string;
  short_ar: string;
  short_en: string;
  label_ar: string;
  label_en: string;
}

export const CLINIC_ICONS: ClinicIconOption[] = [
  { key: 'dermatology', short_ar: 'الجلدية', short_en: 'Derma', label_ar: 'الجلدية', label_en: 'Dermatology' },
  { key: 'dentistry', short_ar: 'الأسنان', short_en: 'Dental', label_ar: 'طب الأسنان', label_en: 'Dentistry' },
  { key: 'pediatrics', short_ar: 'الأطفال', short_en: 'Kids', label_ar: 'طب الأطفال وحديثي الولادة', label_en: 'Pediatrics & New Born' },
  { key: 'neurology', short_ar: 'الأعصاب', short_en: 'Neuro', label_ar: 'المخ والأعصاب', label_en: 'Neurology' },
  { key: 'orthopedics', short_ar: 'العظام', short_en: 'Ortho', label_ar: 'العظام والمفاصل', label_en: 'Orthopedics' },
  { key: 'gynaecology', short_ar: 'النساء', short_en: 'OB/GYN', label_ar: 'أمراض النساء والتوليد', label_en: 'Gynaecology & Obstetrics' },
  { key: 'ent', short_ar: 'أنف وأذن', short_en: 'ENT', label_ar: 'الأنف والأذن والحنجرة', label_en: 'ENT' },
  { key: 'cardiology', short_ar: 'القلب', short_en: 'Cardio', label_ar: 'القلب والأوعية الدموية', label_en: 'Cardiology' },
  { key: 'rheumatology', short_ar: 'روماتيزم', short_en: 'Rheum', label_ar: 'الروماتيزم والمفاصل', label_en: 'Rheumatology' },
  { key: 'urology', short_ar: 'المسالك', short_en: 'Urology', label_ar: 'المسالك البولية والذكورة', label_en: 'Urology & Andrology' },
  { key: 'chest', short_ar: 'الصدرية', short_en: 'Chest', label_ar: 'الأمراض الصدرية', label_en: 'Chest & Respiratory' },
  { key: 'internal-medicine', short_ar: 'الباطنة', short_en: 'Internal', label_ar: 'الباطنة العامة والسكر والغدد', label_en: 'Internal Medicine & Diabetes' },
  { key: 'gastroenterology', short_ar: 'الهضمي', short_en: 'Gastro', label_ar: 'أمراض الجهاز الهضمي', label_en: 'Gastroenterology' },
  { key: 'nutrition', short_ar: 'التغذية', short_en: 'Nutrition', label_ar: 'التغذية العلاجية والسمنة', label_en: 'Nutrition & Obesity' },
  { key: 'general-surgery', short_ar: 'الجراحة', short_en: 'Surgery', label_ar: 'الجراحة العامة', label_en: 'General Surgery' },
  { key: 'geriatrics', short_ar: 'المسنين', short_en: 'Geriatric', label_ar: 'طب المسنين', label_en: 'Geriatrics' },
  { key: 'pain-management', short_ar: 'الألم', short_en: 'Pain', label_ar: 'علاج الألم', label_en: 'Pain Management' },
  { key: 'pediatric-surgery', short_ar: 'ج. أطفال', short_en: 'Ped Surg', label_ar: 'جراحة الأطفال', label_en: 'Pediatric Surgery' },
  { key: 'physiotherapy', short_ar: 'ع. طبيعي', short_en: 'Physio', label_ar: 'العلاج الطبيعي وإصابات الملاعب', label_en: 'Physiotherapy & Sports' },
  { key: 'plastic-surgery', short_ar: 'التجميل', short_en: 'Plastic', label_ar: 'جراحة التجميل', label_en: 'Plastic Surgery' },
];

export const getClinicIconSrc = (icon?: string | null): string | null => {
  if (!icon || typeof icon !== 'string') return null;
  const clean = icon.trim().replace(/\.svg$/i, '');
  if (!clean) return null;
  return `/images/clinics/${clean}.svg`;
};
