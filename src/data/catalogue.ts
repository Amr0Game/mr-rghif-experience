export type Lang = "ar" | "en";

export type CategoryId = "all-day" | "breakfast" | "sandwiches" | "sides" | "drinks";

export type CatalogueItem = {
  id: string;
  category: CategoryId;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  priceSar: number;
  calories: number;
  image: string;
  isPopular?: boolean;
  samplePriceSar: number;
};

export type CatalogueAddon = {
  id: string;
  label: { ar: string; en: string };
  priceSar: number;
  calories: number;
  samplePriceSar: number;
};

export const BRAND_INFO = {
  nameAr: "مستر رغيف",
  nameEn: "MR RGHIF",
  whatsappLocal: "0539929495",
  whatsappIntl: "966539929495",
  hoursAr: "مفتوح 24 ساعة يومياً",
  hoursEn: "Open 24 Hours Daily",
  driveThruAr: "خدمة السيارات",
  driveThruEn: "Drive-Thru",
} as const;

export const CATEGORIES: { id: CategoryId; label: { ar: string; en: string } }[] = [
  { id: "all-day", label: { ar: "طوال اليوم", en: "All Day" } },
  { id: "breakfast", label: { ar: "الفطور", en: "Breakfast" } },
  { id: "sandwiches", label: { ar: "الساندويتشات", en: "Sandwiches" } },
  { id: "sides", label: { ar: "الإضافات", en: "Sides" } },
  { id: "drinks", label: { ar: "المشروبات", en: "Drinks" } },
];

export const CATALOGUE: CatalogueItem[] = [];
export const CATALOGUE_ADDONS: CatalogueAddon[] = [];
export const SAMPLE_ADDONS = CATALOGUE_ADDONS;
export const SAMPLE_CATALOGUE = CATALOGUE;

export function getCatalogueItemById(id: string) {
  return CATALOGUE.find((item) => item.id === id);
}

export const getSampleItemById = getCatalogueItemById;

export function getCatalogueByCategory(category: CategoryId) {
  return CATALOGUE.filter((item) => item.category === category);
}

export function formatSar(amount: number, lang: Lang): string {
  if (!Number.isFinite(amount)) {
    return lang === "ar" ? "0 ر.س" : "SAR 0";
  }
  const formatted = amount.toFixed(2).replace(/\.00$/, "");
  return lang === "ar" ? `${formatted} ر.س` : `SAR ${formatted}`;
}

export function buildWhatsAppUrl(message: string): string {
  const phone = BRAND_INFO.whatsappIntl;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
