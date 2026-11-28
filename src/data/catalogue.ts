export type Lang = "ar" | "en";
export interface BilingualText { ar: string; en: string; }
export type CategoryId = "sandwiches" | "combos" | "sides" | "drinks";
export interface CatalogueCategory { id: CategoryId; label: BilingualText; shortHint: BilingualText; }
export interface SampleAddon { id: string; label: BilingualText; samplePriceSar: number; }
export interface SampleItem {
  id: string; category: CategoryId; isSamplePlaceholder: true; name: BilingualText;
  description: BilingualText; samplePriceSar: number; tag: BilingualText; vibeTags: string[]; customizable: boolean;
}

export const BRAND_INFO = {
  nameAr: "مستر رغيف", nameEn: "MR RGHIF", whatsappLocal: "0539929495", whatsappIntl: "966539929495",
  hoursAr: "مفتوح 24 ساعة يومياً", hoursEn: "Open 24 Hours Daily", driveThruAr: "خدمة السيارات (Drive-Thru)", driveThruEn: "24/7 Drive-Thru",
} as const;

export const CATEGORIES: CatalogueCategory[] = [
  { id: "sandwiches", label: { ar: "ساندوتشات", en: "Sandwiches" }, shortHint: { ar: "ساندوتشات طازجة على الصاج", en: "Fresh sandwiches" } },
  { id: "combos", label: { ar: "بوكسات", en: "Boxes" }, shortHint: { ar: "بوكسات التجمعات", en: "Sharing boxes" } },
  { id: "sides", label: { ar: "إضافات", en: "Extras" }, shortHint: { ar: "صوصات وجبن وبطاطس", en: "Sauces & extras" } },
  { id: "drinks", label: { ar: "مشروبات", en: "Drinks" }, shortHint: { ar: "مشروبات باردة وساخنة", en: "Hot & cold drinks" } },
];

export const BREAD_OPTIONS = [
  { id: "classic-rghif", label: { ar: "رغيف مستر رغيف الطازج", en: "Fresh Rghif" } },
  { id: "toasted-rghif", label: { ar: "رغيف محمّص على الصاج", en: "Toasted Rghif" } },
];

export const SPICE_OPTIONS = [
  { id: "mild", label: { ar: "بدون حرارة", en: "Mild" } },
  { id: "medium", label: { ar: "حرارة متوسطة", en: "Medium" } },
  { id: "bold", label: { ar: "سبايسي حار", en: "Spicy" } },
];

export const SAMPLE_ADDONS: SampleAddon[] = [
  { id: "mr-rghif-sauce", label: { ar: "صوص مستر رغيف", en: "MR RGHIF Sauce" }, samplePriceSar: 1 },
  { id: "spicy-sauce", label: { ar: "صوص سبايسي", en: "Spicy Sauce" }, samplePriceSar: 1 },
  { id: "american-cheese", label: { ar: "جبن أمريكي", en: "American Cheese" }, samplePriceSar: 1 },
  { id: "sticks-potato", label: { ar: "بطاطس عيدان", en: "Potato Sticks" }, samplePriceSar: 3 },
];

const mk = (id: string, cat: CategoryId, ar: string, en: string, dAr: string, price: number, cal: string, vibes: string[], cust = true): SampleItem => ({
  id, category: cat, isSamplePlaceholder: true, name: { ar, en }, description: { ar: dAr, en: dAr },
  samplePriceSar: price, tag: { ar: cal, en: cal }, vibeTags: vibes, customizable: cust,
});

export const SAMPLE_CATALOGUE: SampleItem[] = [
  mk("rghif-chicken", "sandwiches", "دجاج مستر رغيف", "MR RGHIF Chicken", "دجاج بالتتبيلة الخاصة على الصاج، جبن أمريكي، صوص مستر رغيف، بطاطس عيدان", 9, "544 CAL", ["classic", "night"]),
  mk("philadelphia-steak", "sandwiches", "فيلادلفيا ستيك", "Philadelphia Steak", "شرائح لحم بقري على الصاج، فلفل حلو، بصل، جبن أمريكي، صوص مستر رغيف", 9, "590 CAL", ["classic", "night"]),
  mk("liver-sandwich", "sandwiches", "كبدة", "Lamb Liver", "شرائح كبدة غنم طازج مع الفلفل الحلو والبصل", 9, "529 CAL", ["morning", "classic"]),
  mk("sambosa-sandwich", "sandwiches", "سمبوسة", "Sambosa", "سمبوسة بحشو الدجاج، دقوس حار أو شطة، جبن أمريكي", 8, "560 CAL", ["quick", "night"]),
  mk("hot-dog", "sandwiches", "هوت دوغ", "Hot Dog", "نقانق لحم بقري مشوية مع الكاتشب والخردل وبطاطس عيدان", 9, "542 CAL", ["night", "quick"]),
  mk("tuna-sandwich", "sandwiches", "تونا", "Special Tuna", "تونا مطبوخة بخلطة مستر رغيف الخاصة مع صوص البيستو", 8, "320 CAL", ["light", "morning"]),
  mk("truffle-egg", "sandwiches", "بيض ترفل", "Truffle Egg", "بيض مخفوق بالزبدة والكريمة مع صوص الترفل أو الجبنة حسب اختيارك", 8, "290 CAL", ["morning", "classic"]),
  mk("scrambled-egg", "sandwiches", "بيض سكرامبل", "Scrambled Egg", "بيض مخفوق بالزبدة والكريمة سادة أو مع إضافة جبنة بـ 1 ريال", 7, "280 CAL", ["morning", "light"]),
  mk("shakshuka", "sandwiches", "شكشوكة", "Shakshuka", "بيض مخفوق مع الطماطم والبصل والبهارات", 7, "360 CAL", ["morning", "classic"]),
  mk("halloumi-cheese", "sandwiches", "جبن حلومي", "Halloumi", "جبن حلومي مشوي، طماطم، صوص دبس الرمان", 8, "350 CAL", ["morning", "light"]),
  mk("labneh-zaatar", "sandwiches", "لبنة زعتر", "Labneh Zaatar", "لبنة طازجة مع الزعتر البلدي وزيت الزيتون", 7, "260 CAL", ["morning", "light"]),
  mk("labneh-honey", "sandwiches", "لبنة عسل", "Labneh Honey", "لبنة طازجة مع العسل", 7, "290 CAL", ["morning", "light"]),
  mk("beans-sandwich", "sandwiches", "بينز", "Beans", "فاصوليا حمراء بخلطة أمي الخاصة سادة أو مع جبن بـ 1 ريال", 7, "350 CAL", ["morning", "classic"]),
  mk("beans-egg", "sandwiches", "بينز بالبيض", "Beans & Egg", "فاصوليا حمراء بالبيض بخلطة أمي الخاصة سادة أو مع جبن بـ 1 ريال", 8, "360 CAL", ["morning", "classic"]),
  mk("box-classic", "combos", "بوكس مستر رغيف - كلاسيك", "Classic Box", "6 ساندوتشات من اختيارك من البيض والأجبان والتونا والكبدة (اكتب اختيارك بالملاحظات)", 39, "6 ساندوتشات", ["feast", "morning"]),
  mk("box-super", "combos", "بوكس مستر رغيف - سوبر", "Super Box", "6 ساندوتشات من اختيارك من جميع أصناف المنيو (اكتب اختيارك بالملاحظات)", 48, "6 سوبر", ["feast", "night"]),
  mk("side-potato", "sides", "بطاطس عيدان", "Potato Sticks", "بطاطس عيدان مقرمشة", 3, "120 CAL", ["quick"], false),
  mk("side-sauce", "sides", "صوص مستر رغيف", "MR RGHIF Sauce", "صوص مستر رغيف الخاص", 1, "140 CAL", ["quick"], false),
  mk("side-spicy", "sides", "صوص سبايسي", "Spicy Sauce", "صوص سبايسي حار", 1, "90 CAL", ["quick"], false),
  mk("side-cheese", "sides", "جبن أمريكي", "American Cheese", "شريحة جبن أمريكي إضافية", 1, "70 CAL", ["quick"], false),
  mk("drink-hibiscus", "drinks", "عصير كركديه", "Hibiscus Juice", "عصير كركديه بارد ومنعش", 8, "مميز", ["night", "light"], false),
  mk("drink-coffee", "drinks", "قهوة اليوم", "Coffee of the Day", "قهوة اليوم الطازجة", 7, "ساخن", ["morning", "night"], false),
  mk("drink-adani", "drinks", "شاي عدني", "Adani Tea", "شاي عدني أصيل", 5, "ساخن", ["morning", "night"], false),
  mk("drink-milk-tea", "drinks", "شاهي حليب", "Milk Tea", "شاهي بالحليب الساخن", 5, "ساخن", ["morning"], false),
  mk("drink-tea", "drinks", "شاي سادة", "Plain Tea", "شاي أحمر سادة", 4, "ساخن", ["morning", "light"], false),
  mk("drink-soft", "drinks", "مشروبات غازية", "Soft Drinks", "مشروب غازي بارد", 5, "بارد", ["night", "quick"], false),
  mk("drink-water", "drinks", "ماء", "Water", "مياه شرب نقية", 1, "بارد", ["light", "quick"], false),
];

export const getSampleItemById = (id: string) => SAMPLE_CATALOGUE.find((item) => item.id === id);
export const formatSar = (amount: number, lang: Lang) => {
  const f = amount.toFixed(2).replace(/\.00$/, "");
  return lang === "ar" ? `${f} ر.س` : `SAR ${f}`;
};
export const buildWhatsAppUrl = (message: string) => `https://wa.me{BRAND_INFO.whatsappIntl}?text=${encodeURIComponent(message)}`;
