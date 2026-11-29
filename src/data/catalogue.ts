
export type Lang = "ar" | "en";

export type CategoryId =
  | "all-day"
  | "breakfast"
  | "sandwiches"
  | "sides"
  | "drinks";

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

export const CATEGORIES: {
  id: CategoryId;
  label: { ar: string; en: string };
}[] = [
  {
    id: "all-day",
    label: { ar: "طوال اليوم", en: "All Day" },
  },
  {
    id: "breakfast",
    label: { ar: "الفطور", en: "Breakfast" },
  },
  {
    id: "sandwiches",
    label: { ar: "الساندويتشات", en: "Sandwiches" },
  },
  {
    id: "sides",
    label: { ar: "الإضافات", en: "Sides" },
  },
  {
    id: "drinks",
    label: { ar: "المشروبات", en: "Drinks" },
  },
];

export const CATALOGUE: CatalogueItem[] = [
  {
    id: "egg-truffle",
    category: "breakfast",
    name: { ar: "بيض ترفل", en: "Truffle Egg" },
    description: {
      ar: "ساندويتش بيض بنكهة الترفل.",
      en: "Egg sandwich with truffle flavor.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    isPopular: true,
    samplePriceSar: 0,
  },
  {
    id: "egg-caramel",
    category: "breakfast",
    name: { ar: "بيض كراميل", en: "Caramel Egg" },
    description: {
      ar: "ساندويتش بيض بلمسة كراميل.",
      en: "Egg sandwich with a caramel touch.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    samplePriceSar: 0,
  },
  {
    id: "hot-dog",
    category: "sandwiches",
    name: { ar: "هوت دوغ", en: "Hot Dog" },
    description: {
      ar: "ساندويتش هوت دوغ.",
      en: "Hot dog sandwich.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    samplePriceSar: 0,
  },
  {
    id: "tuna",
    category: "sandwiches",
    name: { ar: "تونا", en: "Tuna" },
    description: {
      ar: "ساندويتش تونا.",
      en: "Tuna sandwich.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    samplePriceSar: 0,
  },
  {
    id: "liver",
    category: "sandwiches",
    name: { ar: "كبدة", en: "Liver" },
    description: {
      ar: "ساندويتش كبدة.",
      en: "Liver sandwich.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    samplePriceSar: 0,
  },
  {
    id: "samosa",
    category: "sides",
    name: { ar: "سمبوسة", en: "Samosa" },
    description: {
      ar: "سمبوسة.",
      en: "Samosa.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    samplePriceSar: 0,
  },
  {
    id: "falafel-steak",
    category: "sandwiches",
    name: { ar: "فلافل ستيك", en: "Falafel Steak" },
    description: {
      ar: "ساندويتش فلافل.",
      en: "Falafel sandwich.",
    },
    priceSar: 0,
    calories: 0,
    image: "",
    samplePriceSar: 0,
  },
];

export const CATALOGUE_ADDONS: CatalogueAddon[] = [
  {
    id: "extra-cheese",
    label: { ar: "جبنة إضافية", en: "Extra Cheese" },
    priceSar: 0,
    calories: 0,
    samplePriceSar: 0,
  },
  {
    id: "extra-sauce",
    label: { ar: "صوص إضافي", en: "Extra Sauce" },
    priceSar: 0,
    calories: 0,
    samplePriceSar: 0,
  },
  {
    id: "sticks-potato",
    label: { ar: "بطاطس عيدان", en: "Potato Sticks" },
    priceSar: 3,
    calories: 120,
    samplePriceSar: 3,
  },
];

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
  const formatted = amount.toFixed(2).replace(/\.00$/, "");

  return lang === "ar"
    ? `${formatted} ر.س`
    : `SAR ${formatted}`;
}

export function buildWhatsAppUrl(message: string): string {
  const phone = BRAND_INFO.whatsappIntl;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

