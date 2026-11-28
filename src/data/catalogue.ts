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

export interface CatalogueAddon {
  id: string;
  label: BilingualText;
  priceSar: number;
  calories: number | null;
  samplePriceSar: number;
}

export interface CatalogueItem {
  id: string;
  category: CategoryId;
  name: BilingualText;
  description: BilingualText;
  priceSar: number;
  calories: number | null;
  tag: BilingualText;
  vibeTags: string[];
  customizable: boolean;
  isSamplePlaceholder: false;
  samplePriceSar: number;
}

export type SampleItem = CatalogueItem;
export type SampleAddon = CatalogueAddon;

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

export const CATEGORIES: CatalogueCategory[] = [
  {
    id: "sandwiches",
    label: { ar: "ساندويتشات", en: "Sandwiches" },
    shortHint: { ar: "ساندويتشات مستر رغيف", en: "MR RGHIF Sandwiches" },
  },
  {
    id: "combos",
    label: { ar: "بوكسات", en: "Boxes" },
    shortHint: { ar: "بوكسات مستر رغيف", en: "MR RGHIF Boxes" },
  },
  {
    id: "sides",
    label: { ar: "إضافات", en: "Extras" },
    shortHint: { ar: "الإضافات والصوصات", en: "Extras and Sauces" },
  },
  {
    id: "drinks",
    label: { ar: "مشروبات", en: "Drinks" },
    shortHint: { ar: "المشروبات", en: "Drinks" },
  },
];

export const BREAD_OPTIONS = [
  {
    id: "classic-rghif",
    label: { ar: "رغيف مستر رغيف الطازج", en: "Fresh MR RGHIF Bread" },
  },
  {
    id: "toasted-rghif",
    label: { ar: "رغيف محمّص على الصاج", en: "Toasted Bread" },
  },
];

export const SPICE_OPTIONS = [
  { id: "mild", label: { ar: "بدون حرارة", en: "Mild" } },
  { id: "medium", label: { ar: "حرارة متوسطة", en: "Medium" } },
  { id: "bold", label: { ar: "سبايسي حار", en: "Spicy" } },
];

function makeItem(
  id: string,
  category: CategoryId,
  nameAr: string,
  nameEn: string,
  descriptionAr: string,
  descriptionEn: string,
  priceSar: number,
  calories: number | null,
  vibeTags: string[],
  customizable = true,
): CatalogueItem {
  return {
    id,
    category,
    name: { ar: nameAr, en: nameEn },
    description: {
      ar: descriptionAr,
      en: descriptionEn,
    },
    priceSar,
    calories,
    tag: {
      ar: calories === null ? "" : `CAL ${calories}`,
      en: calories === null ? "" : `CAL ${calories}`,
    },
    vibeTags,
    customizable,
    isSamplePlaceholder: false,
    samplePriceSar: priceSar,
  };
}

export const CATALOGUE: CatalogueItem[] = [
  makeItem(
    "rghif-chicken",
    "sandwiches",
    "دجاج مستر رغيف",
    "MR RGHIF Chicken",
    "دجاج متبل بالخلطة السرية الصباح مع جبن أمريكي وصوص مستر رغيف وشطة حلوة وصلصة صويا",
    "Chicken marinated with the secret morning seasoning, American cheese, MR RGHIF sauce, sweet chili and soy sauce.",
    9,
    544,
    ["classic", "night"],
  ),
  makeItem(
    "philadelphia-steak",
    "sandwiches",
    "فيلادلفيا ستيك",
    "Philadelphia Steak",
    "شرائح ستيك على الصاج مع جبن أمريكي وصلصة مستر رغيف",
    "Grilled steak slices with American cheese and MR RGHIF sauce.",
    9,
    590,
    ["classic", "night"],
  ),
  makeItem(
    "sambosa-sandwich",
    "sandwiches",
    "سبوسة",
    "Sambosa",
    "سبوسة بصوص مستر رغيف مع جبن أمريكي وشطة أمريكي",
    "Sambosa with MR RGHIF sauce, American cheese and American chili sauce.",
    8,
    560,
    ["quick", "night"],
  ),
  makeItem(
    "liver-sandwich",
    "sandwiches",
    "كبدة",
    "Liver",
    "شرائح كبدة متبلة على الصاج مع بصل وفلفل وبقدونس",
    "Seasoned liver slices grilled with onion, pepper and parsley.",
    9,
    529,
    ["morning", "classic"],
  ),
  makeItem(
    "tuna-sandwich",
    "sandwiches",
    "تونا",
    "Tuna",
    "تونا متبلة بخلطة مستر رغيف مع جبن أمريكي وصوص مستر رغيف",
    "Tuna seasoned with MR RGHIF seasoning, American cheese and MR RGHIF sauce.",
    8,
    320,
    ["light", "morning"],
  ),
  makeItem(
    "hot-dog",
    "sandwiches",
    "هوت دوغ",
    "Hot Dog",
    "هوت دوغ مشوي مع صوص مستر رغيف وكاتشب وخردل وبصل مقلي",
    "Grilled hot dog with MR RGHIF sauce, ketchup, mustard and fried onion.",
    9,
    542,
    ["night", "quick"],
  ),
  makeItem(
    "truffle-egg",
    "sandwiches",
    "بيض ترفل",
    "Truffle Egg",
    "بيض مخفوق مع صوص الترفل وجبن أمريكي مع صوص الترفل حسب الاختيار",
    "Scrambled eggs with truffle sauce and American cheese, with truffle sauce as selected.",
    8,
    290,
    ["morning", "classic"],
  ),
  makeItem(
    "scrambled-egg",
    "sandwiches",
    "بيض سكرامبل",
    "Scrambled Egg",
    "بيض سكرامبل مع جبن أمريكي وزبدة وبقدونس",
    "Scrambled eggs with American cheese, butter and parsley.",
    7,
    280,
    ["morning", "light"],
  ),
  makeItem(
    "shakshuka",
    "sandwiches",
    "شكشوكة",
    "Shakshuka",
    "بيض مطبوخ مع صوص الشكشوكة والفلفل والبصل",
    "Eggs cooked with shakshuka sauce, pepper and onion.",
    7,
    360,
    ["morning", "classic"],
  ),
  makeItem(
    "halloumi-cheese",
    "sandwiches",
    "جبن حلومي",
    "Halloumi Cheese",
    "جبن حلومي مشوي مع طماطم وخيار وزيتون وصوص مستر رغيف",
    "Grilled halloumi cheese with tomato, cucumber, olives and MR RGHIF sauce.",
    8,
    350,
    ["morning", "light"],
  ),
  makeItem(
    "labneh-zaatar",
    "sandwiches",
    "لبنة زعتر",
    "Labneh Zaatar",
    "لبنة مع زعتر وزيت زيتون وخيار وطماطم",
    "Labneh with zaatar, olive oil, cucumber and tomato.",
    7,
    260,
    ["morning", "light"],
  ),
  makeItem(
    "labneh-honey",
    "sandwiches",
    "لبنة عسل",
    "Labneh Honey",
    "لبنة مع عسل وزيت زيتون وزعتر",
    "Labneh with honey, olive oil and zaatar.",
    7,
    290,
    ["morning", "light"],
  ),
  makeItem(
    "beans-sandwich",
    "sandwiches",
    "بينز",
    "Beans",
    "فاصوليا مطبوخة على الصاج مع بصل وفلفل وجبن أمريكي",
    "Beans cooked on the griddle with onion, pepper and American cheese.",
    7,
    350,
    ["morning", "classic"],
  ),
  makeItem(
    "beans-egg",
    "sandwiches",
    "بينز بالبيض",
    "Beans and Egg",
    "فاصوليا حمراء مطبوخة على الصاج مع بيض وجبن أمريكي",
    "Red beans cooked on the griddle with eggs and American cheese.",
    8,
    360,
    ["morning", "classic"],
  ),
  makeItem(
    "box-classic",
    "combos",
    "بوكس مستر رغيف - كلاسيك",
    "MR RGHIF Classic Box",
    "6 ساندويتشات من اختيارك من 3 أنواع كلاسيك",
    "6 sandwiches of your choice from 3 classic varieties.",
    39,
    null,
    ["feast", "morning"],
    false,
  ),
  makeItem(
    "box-super",
    "combos",
    "بوكس مستر رغيف - سوبر",
    "MR RGHIF Super Box",
    "8 ساندويتشات من اختيارك من 3 أنواع كلاسيك",
    "8 sandwiches of your choice from 3 classic varieties.",
    48,
    null,
    ["feast", "night"],
    false,
  ),
  makeItem(
    "side-sauce",
    "sides",
    "صوص مستر رغيف",
    "MR RGHIF Sauce",
    "صوص مستر رغيف الخاص",
    "MR RGHIF special sauce.",
    1,
    140,
    ["quick"],
    false,
  ),
  makeItem(
    "side-spicy",
    "sides",
    "صوص سبلايسي",
    "Spicy Sauce",
    "صوص سبلايسي",
    "Spicy sauce.",
    1,
    null,
    ["quick"],
    false,
  ),
  makeItem(
    "side-cheese",
    "sides",
    "جبن أمريكي",
    "American Cheese",
    "شريحة جبن أمريكي إضافية",
    "Extra American cheese slice.",
    1,
    70,
    ["quick"],
    false,
  ),
  makeItem(
    "side-potato",
    "sides",
    "بطاطس عيدان",
    "Potato Sticks",
    "بطاطس عيدان مقرمشة",
    "Crispy potato sticks.",
    3,
    120,
    ["quick"],
    false,
  ),
  makeItem(
    "drink-adani",
    "drinks",
    "شاي عدني",
    "Adani Tea",
    "شاي عدني",
    "Adani tea.",
    5,
    null,
    ["morning", "night"],
    false,
  ),
  makeItem(
    "drink-tea",
    "drinks",
    "شاي سادة",
    "Plain Tea",
    "شاي سادة",
    "Plain tea.",
    4,
    null,
    ["morning", "light"],
    false,
  ),
  makeItem(
    "drink-milk-tea",
    "drinks",
    "شاي حليب",
    "Milk Tea",
    "شاي بالحليب",
    "Milk tea.",
    5,
    null,
    ["morning"],
    false,
  ),
  makeItem(
    "drink-soft",
    "drinks",
    "مشروبات غازية",
    "Soft Drinks",
    "مشروبات غازية",
    "Soft drinks.",
    5,
    null,
    ["night", "quick"],
    false,
  ),
  makeItem(
    "drink-water",
    "drinks",
    "ماء",
    "Water",
    "ماء",
    "Water.",
    1,
    null,
    ["light", "quick"],
    false,
  ),
  makeItem(
    "drink-hibiscus",
    "drinks",
    "عصير كركديه",
    "Hibiscus Juice",
    "عصير كركديه",
    "Hibiscus juice.",
    8,
    null,
    ["night", "light"],
    false,
  ),
  makeItem(
    "drink-coffee",
    "drinks",
    "قهوة اليوم",
    "Coffee of the Day",
    "قهوة اليوم",
    "Coffee of the day.",
    7,
    null,
    ["morning", "night"],
    false,
  ),
];

export const CATALOGUE_ADDONS: CatalogueAddon[] = [
  {
    id: "mr-rghif-sauce",
    label: { ar: "صوص مستر رغيف", en: "MR RGHIF Sauce" },
    priceSar: 1,
    calories: 140,
    samplePriceSar: 1,
  },
  {
    id: "spicy-sauce",
    label: { ar: "صوص سبلايسي", en: "Spicy Sauce" },
    priceSar: 1,
    calories: null,
    samplePriceSar: 1,
  },
  {
    id: "american-cheese",
    label: { ar: "جبن أمريكي", en: "American Cheese" },
    priceSar: 1,
    calories: 70,
    samplePriceSar: 1,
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

export function buildWhatsAppUrl(message: string): string {https://wa.me{BRAND_INFO.whatsappIntl}?text=${encodeURIComponent(message)}`;
  return `https://wa.me/${BRAND_INFO.whatsappIntl}?text=${encodeURIComponent(message)}`;
}
