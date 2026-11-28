export type Lang = "ar" | "en";

export interface BilingualText {
  ar: string;
  en: string;
}

export type CategoryId = "sandwiches" | "combos" | "sides" | "drinks";

export interface CatalogueCategory {
  id: CategoryId;
  label: BilingualText;
  shortHint: BilingualText;
}

export interface SampleAddon {
  id: string;
  label: BilingualText;
  samplePriceSar: number;
}

export interface SampleItem {
  id: string;
  category: CategoryId;
  isSamplePlaceholder: true;
  name: BilingualText;
  description: BilingualText;
  samplePriceSar: number;
  tag: BilingualText;
  vibeTags: string[];
  customizable: boolean;
}

export const BRAND_INFO = {
  nameAr: "مستر رغيف",
  nameEn: "MR RGHIF",
  whatsappLocal: "0539929495",
  whatsappIntl: "966539929495",
  hoursAr: "مفتوح 24 ساعة يومياً",
  hoursEn: "Open 24 Hours Daily",
  driveThruAr: "خدمة السيارات (Drive-Thru)",
  driveThruEn: "24/7 Drive-Thru",
} as const;

export const CATEGORIES: CatalogueCategory[] = [
  {
    id: "sandwiches",
    label: { ar: "ساندوتشات (نماذج)", en: "Sandwiches (Sample)" },
    shortHint: { ar: "نماذج عرض لساندوتشات الرغيف", en: "Sample loaf sandwich placeholders" },
  },
  {
    id: "combos",
    label: { ar: "وجبات (نماذج)", en: "Combos (Sample)" },
    shortHint: { ar: "نماذج عرض للوجبات المتكاملة", en: "Sample combo box placeholders" },
  },
  {
    id: "sides",
    label: { ar: "جانبيات (نماذج)", en: "Sides (Sample)" },
    shortHint: { ar: "نماذج عرض للإضافات الجانبية", en: "Sample side item placeholders" },
  },
  {
    id: "drinks",
    label: { ar: "مشروبات (نماذج)", en: "Drinks (Sample)" },
    shortHint: { ar: "نماذج عرض للمشروبات الباردة", en: "Sample beverage placeholders" },
  },
];

export const BREAD_OPTIONS: Array<{ id: string; label: BilingualText }> = [
  { id: "classic-rghif", label: { ar: "خبز رغيف كلاسيك (نموذج)", en: "Classic Loaf (Sample)" } },
  { id: "toasted-rghif", label: { ar: "خبز محمّص مقرمش (نموذج)", en: "Toasted Crisp Loaf (Sample)" } },
  { id: "soft-wrap", label: { ar: "خبز طري خفيف (نموذج)", en: "Soft Light Wrap (Sample)" } },
];

export const SPICE_OPTIONS: Array<{ id: string; label: BilingualText }> = [
  { id: "mild", label: { ar: "بدون حرارة", en: "Mild" } },
  { id: "medium", label: { ar: "حرارة متوسطة", en: "Medium" } },
  { id: "bold", label: { ar: "حار جداً", en: "Extra Bold" } },
];

export const SAMPLE_ADDONS: SampleAddon[] = [
  { id: "extra-sauce", label: { ar: "صوص إضافي (نموذج)", en: "Extra Sauce (Sample)" }, samplePriceSar: 3 },
  { id: "extra-cheese", label: { ar: "جبن إضافي (نموذج)", en: "Extra Cheese (Sample)" }, samplePriceSar: 4 },
  { id: "pickles-mix", label: { ar: "مخللات مقرمشة (نموذج)", en: "Crispy Pickles (Sample)" }, samplePriceSar: 2 },
];

export const SAMPLE_CATALOGUE: SampleItem[] = [
  {
    id: "sample-rghif-01",
    category: "sandwiches",
    isSamplePlaceholder: true,
    name: { ar: "نموذج رغيف #1 — اختيار كلاسيكي", en: "Sample Loaf #1 — Classic Pick" },
    description: {
      ar: "عنصر تجريبي للعرض فقط. سيُستبدل بوصف ومكوّنات الصنف الرسمي من مستر رغيف.",
      en: "Sample placeholder item for preview only. Official MR RGHIF item details will replace this.",
    },
    samplePriceSar: 22,
    tag: { ar: "نموذج تجريبي", en: "Sample Placeholder" },
    vibeTags: ["classic", "night", "quick"],
    customizable: true,
  },
  {
    id: "sample-rghif-02",
    category: "sandwiches",
    isSamplePlaceholder: true,
    name: { ar: "نموذج رغيف #2 — نكهة مدخّنة حارة", en: "Sample Loaf #2 — Bold & Smoky" },
    description: {
      ar: "عنصر تجريبي للعرض فقط. يوضّح شكل البطاقة وخيارات التخصيص قبل ربط الأصناف الفعلية.",
      en: "Sample placeholder item for preview only. Demonstrates card layout and customization options.",
    },
    samplePriceSar: 25,
    tag: { ar: "نموذج تجريبي", en: "Sample Placeholder" },
    vibeTags: ["bold", "spicy", "feast"],
    customizable: true,
  },
  {
    id: "sample-rghif-03",
    category: "sandwiches",
    isSamplePlaceholder: true,
    name: { ar: "نموذج رغيف #3 — خيار خفيف وسريع", en: "Sample Loaf #3 — Light & Quick" },
    description: {
      ar: "عنصر تجريبي للعرض فقط بدون ادعاء سعرات حرارية أو تفاصيل رسمية حتى اعتماد القائمة.",
      en: "Sample placeholder item without invented calories or official specs until configured.",
    },
    samplePriceSar: 19,
    tag: { ar: "نموذج تجريبي", en: "Sample Placeholder" },
    vibeTags: ["light", "morning", "quick"],
    customizable: true,
  },
  {
    id: "sample-combo-01",
    category: "combos",
    isSamplePlaceholder: true,
    name: { ar: "نموذج وجبة #1 — بوكس السيارة", en: "Sample Combo #1 — Drive-Thru Box" },
    description: {
      ar: "وجبة تجريبية للعرض فقط توضّح تجربة الطلب السريع لخدمة السيارات على مدار 24 ساعة.",
      en: "Sample combo placeholder demonstrating the 24-hour drive-thru ordering flow.",
    },
    samplePriceSar: 34,
    tag: { ar: "نموذج وجبة", en: "Sample Combo" },
    vibeTags: ["feast", "night", "classic"],
    customizable: true,
  },
  {
    id: "sample-side-01",
    category: "sides",
    isSamplePlaceholder: true,
    name: { ar: "نموذج جانبي #1 — بطاطس مقرمشة", en: "Sample Side #1 — Crispy Side" },
    description: {
      ar: "صنف جانبي تجريبي للعرض فقط. الأسعار والمكونات الفعلية تُحدّد لاحقاً من إدارة المطعم.",
      en: "Sample side placeholder. Actual items and pricing will be configured by the owner.",
    },
    samplePriceSar: 11,
    tag: { ar: "نموذج جانبي", en: "Sample Side" },
    vibeTags: ["quick", "feast"],
    customizable: false,
  },
  {
    id: "sample-drink-01",
    category: "drinks",
    isSamplePlaceholder: true,
    name: { ar: "نموذج مشروب #1 — مشروب بارد منعش", en: "Sample Drink #1 — Chilled Refreshment" },
    description: {
      ar: "مشروب تجريبي للعرض فقط لاختبار السلة وحساب الإجمالي بالريال السعودي.",
      en: "Sample beverage placeholder to test cart quantity and SAR totals.",
    },
    samplePriceSar: 8,
    tag: { ar: "نموذج مشروب", en: "Sample Drink" },
    vibeTags: ["light", "morning", "night"],
    customizable: false,
  },
];

export function getSampleItemById(id: string): SampleItem | undefined {
  return SAMPLE_CATALOGUE.find((item) => item.id === id);
}

export function formatSar(amount: number, lang: Lang): string {
  const formatted = amount.toFixed(2).replace(/\.00$/, "");
  return lang === "ar" ? `${formatted} ر.س` : `SAR ${formatted}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_INFO.whatsappIntl}?text=${encodeURIComponent(message)}`;
}