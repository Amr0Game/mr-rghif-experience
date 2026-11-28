import type { BilingualText } from "./catalogue";

export interface QuizQuestion {
  id: string;
  prompt: BilingualText;
  options: Array<{ id: string; label: BilingualText; tag: string }>;
}

export const TASTE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "time",
    prompt: { ar: "متى غالباً تطلب من مستر رغيف؟", en: "When do you usually crave MR RGHIF?" },
    options: [
      { id: "morning", label: { ar: "صباحاً أو وقت الدوام", en: "Morning or work break" }, tag: "morning" },
      { id: "night", label: { ar: "آخر الليل بعد 12", en: "Late-night after midnight" }, tag: "night" },
      { id: "anytime", label: { ar: "أي وقت على الطريق", en: "Anytime on the road" }, tag: "quick" },
    ],
  },
  {
    id: "flavor",
    prompt: { ar: "أي مزاج نكهة يشدّك اليوم؟", en: "Which flavor mood fits you today?" },
    options: [
      { id: "classic", label: { ar: "كلاسيك متوازن ومضمون", en: "Balanced & classic" }, tag: "classic" },
      { id: "bold", label: { ar: "جريء، مدخّن وحار", en: "Bold, smoky & spicy" }, tag: "bold" },
      { id: "light", label: { ar: "خفيف ومنعش", en: "Light & refreshing" }, tag: "light" },
    ],
  },
  {
    id: "hunger",
    prompt: { ar: "كيف مستوى الجوع الآن؟", en: "How hungry are you right now?" },
    options: [
      { id: "quick", label: { ar: "ساندوتش سريع يكفي", en: "One quick sandwich" }, tag: "quick" },
      { id: "feast", label: { ar: "وجبة كاملة مع جانبيات", en: "Full combo feast" }, tag: "feast" },
      { id: "light", label: { ar: "شيء خفيف مع مشروب", en: "Something light with a drink" }, tag: "light" },
    ],
  },
];

export interface DailyRiddle {
  id: string;
  title: BilingualText;
  clue: BilingualText;
  hint: BilingualText;
  options: Array<{ id: string; label: BilingualText }>;
  correctOptionId: string;
  demoPoints: number;
  explanation: BilingualText;
}

export const DAILY_RIDDLES: DailyRiddle[] = [
  {
    id: "riddle-24h",
    title: { ar: "لغز السهر والسيارة", en: "The Late-Night Drive Riddle" },
    clue: {
      ar: "أضواءه ما تنطفي الفجر ولا نص الليل، تمرّه بسيارتك وتطلع برغيفك الساخن.. من هو؟",
      en: "Its lights never turn off at dawn or midnight—you cruise through and leave with a warm loaf. What service is it?",
    },
    hint: { ar: "خدمة سريعة بدون ما تنزل من سيارتك.", en: "Fast service without leaving your car." },
    options: [
      { id: "a", label: { ar: "خدمة السيارات 24 ساعة في مستر رغيف", en: "MR RGHIF 24-Hour Drive-Thru" } },
      { id: "b", label: { ar: "مقهى يغلق العصر", en: "An afternoon-only cafe" } },
      { id: "c", label: { ar: "متجر إلكتروني فقط", en: "An online-only store" } },
    ],
    correctOptionId: "a",
    demoPoints: 25,
    explanation: {
      ar: "إجابة صحيحة! مستر رغيف يرحّب بك 24 ساعة مع خدمة السيارات.",
      en: "Spot on! MR RGHIF welcomes you 24 hours a day with Drive-Thru service.",
    },
  },
  {
    id: "riddle-toasted",
    title: { ar: "سرّ القرمشة الذهبية", en: "Secret of the Golden Toast" },
    clue: {
      ar: "من برّا ذهبي ومحمّص، ومن جوّا دافي وطري، ويجمع كل النكهات بيد وحدة.. وش يكون؟",
      en: "Golden and toasted outside, warm and soft inside, holding every flavor in one hand. What is it?",
    },
    hint: { ar: "اسم البراند نفسه يدل عليه!", en: "The brand name itself gives it away!" },
    options: [
      { id: "a", label: { ar: "كوب شاي", en: "A tea cup" } },
      { id: "b", label: { ar: "الرغيف الساخن", en: "The warm loaf (Rghif)" } },
      { id: "c", label: { ar: "صحن سلطة بارد", en: "A cold salad bowl" } },
    ],
    correctOptionId: "b",
    demoPoints: 30,
    explanation: {
      ar: "ممتاز! الرغيف الطازج هو قلب التجربة في مستر رغيف.",
      en: "Great job! A freshly toasted loaf is at the heart of MR RGHIF.",
    },
  },
  {
    id: "riddle-whatsapp",
    title: { ar: "خط التواصل المباشر", en: "The Direct Line" },
    clue: {
      ar: "لو احتجت تتواصل مع مستر رغيف مباشرة للاستفسار، أي وسيلة متوفرة هنا داخل التطبيق؟",
      en: "When you want to reach MR RGHIF directly with a question, which contact channel is ready in this app?",
    },
    hint: { ar: "يبدأ بالرقم 0539...", en: "Starts with 0539..." },
    options: [
      { id: "a", label: { ar: "واتساب 0539929495", en: "WhatsApp 0539929495" } },
      { id: "b", label: { ar: "بريد ورقي", en: "Paper mail" } },
      { id: "c", label: { ar: "فاكس", en: "Fax machine" } },
    ],
    correctOptionId: "a",
    demoPoints: 20,
    explanation: {
      ar: "صحيح! يمكنك التواصل مباشرة عبر واتساب 0539929495.",
      en: "Correct! You can reach the team directly on WhatsApp at 0539929495.",
    },
  },
];

export interface DemoChallenge {
  id: string;
  title: BilingualText;
  description: BilingualText;
  demoPoints: number;
}

export const DEMO_CHALLENGES: DemoChallenge[] = [
  {
    id: "ch-quiz",
    title: { ar: "أكمل اختبار «اكتشف رغيفك»", en: "Complete the Taste Quiz" },
    description: { ar: "جرّب اختبار الذوق للحصول على توصية تجريبية.", en: "Try the taste quiz to unlock a sample match." },
    demoPoints: 20,
  },
  {
    id: "ch-riddle",
    title: { ar: "حل لغز «سرّ رغيف» اليومي", en: "Solve a Daily Riddle" },
    description: { ar: "أجب عن لغز واحد على الأقل في لعبة سرّ رغيف.", en: "Answer at least one riddle in Sirr Rghif." },
    demoPoints: 25,
  },
  {
    id: "ch-cart",
    title: { ar: "جرّب تخصيص نموذج في السلة", en: "Customize a Sample Item" },
    description: { ar: "أضف أي نموذج تجريبي إلى السلة لتجربة خطوات الطلب.", en: "Add any sample item to test the cart flow." },
    demoPoints: 15,
  },
];

export interface DemoLeaderboardEntry {
  rank: number;
  aliasAr: string;
  aliasEn: string;
  demoPoints: number;
  badge: BilingualText;
}

export const DEMO_LEADERBOARD: DemoLeaderboardEntry[] = [
  { rank: 1, aliasAr: "عضو تجريبي #1", aliasEn: "Demo Member #1", demoPoints: 420, badge: { ar: "سفير الرغيف (تجريبي)", en: "Loaf Ambassador (Demo)" } },
  { rank: 2, aliasAr: "عضو تجريبي #2", aliasEn: "Demo Member #2", demoPoints: 365, badge: { ar: "رفيق السهر (تجريبي)", en: "Night Owl (Demo)" } },
  { rank: 3, aliasAr: "عضو تجريبي #3", aliasEn: "Demo Member #3", demoPoints: 310, badge: { ar: "ذوّاق (تجريبي)", en: "Taster (Demo)" } },
  { rank: 4, aliasAr: "عضو تجريبي #4", aliasEn: "Demo Member #4", demoPoints: 245, badge: { ar: "مستكشف (تجريبي)", en: "Explorer (Demo)" } },
];

export interface RafiqQuickPrompt {
  id: string;
  label: BilingualText;
}

export const RAFIQ_QUICK_PROMPTS: RafiqQuickPrompt[] = [
  { id: "hours", label: { ar: "ما هي ساعات العمل؟", en: "What are your hours?" } },
  { id: "drivethru", label: { ar: "هل تتوفر خدمة السيارات؟", en: "Do you have Drive-Thru?" } },
  { id: "whatsapp", label: { ar: "كيف أتواصل على واتساب؟", en: "How can I contact WhatsApp?" } },
  { id: "sample", label: { ar: "هل الأسعار والأصناف حقيقية؟", en: "Are items & prices official?" } },
  { id: "install", label: { ar: "كيف أثبّت التطبيق على جوالي؟", en: "How do I install the app?" } },
];

export function getScriptedRafiqReply(input: string, lang: "ar" | "en"): string {
  const q = input.toLowerCase();
  if (q.includes("24") || q.includes("ساعات") || q.includes("وقت") || q.includes("hour") || q.includes("open")) {
    return lang === "ar"
      ? "مستر رغيف مفتوح 24 ساعة يومياً لخدمتك في أي وقت! (رد تجريبي مبرمج — المساعد الذكي المباشر يتطلب ربط واجهة برمجية)."
      : "MR RGHIF is open 24 hours a day! (Scripted demo reply — live AI requires API/backend configuration.)";
  }
  if (q.includes("سيار") || q.includes("drive") || q.includes("استلام") || q.includes("pickup")) {
    return lang === "ar"
      ? "نعم! تتوفر خدمة السيارات (Drive-Thru) والاستلام من الفرع. يمكنك تجربة اختيار الطريقة في شاشة السلة (وضع معاينة تجريبي حالياً)."
      : "Yes! Both Drive-Thru and branch pickup are supported. You can preview selecting your handoff option in the cart screen (demo preview mode).";
  }
  if (q.includes("واتساب") || q.includes("رقم") || q.includes("تواصل") || q.includes("whatsapp") || q.includes("contact")) {
    return lang === "ar"
      ? "رقم الواتساب والتواصل المباشر لمستر رغيف هو 0539929495. يمكنك الضغط على زر واتساب من الرئيسية أو السلة للتواصل فوراً."
      : "MR RGHIF's direct WhatsApp & contact number is 0539929495. Tap any WhatsApp button in the app to message directly.";
  }
  if (q.includes("سعر") || q.includes("أصناف") || q.includes("قائم") || q.includes("price") || q.includes("official") || q.includes("sample")) {
    return lang === "ar"
      ? "الأصناف والأسعار الظاهرة حالياً هي نماذج تجريبية للعرض فقط وليست الأصناف الرسمية بعد. سيتم ربط الأصناف والأسعار الفعلية من إدارة مستر رغيف."
      : "All items and SAR prices shown right now are clearly labeled sample placeholders—not official items yet. The owner will connect the real catalogue for production.";
  }
  if (q.includes("تثبيت") || q.includes("جوال") || q.includes("آيفون") || q.includes("install") || q.includes("iphone") || q.includes("android")) {
    return lang === "ar"
      ? "لتثبيت التطبيق على آيفون: افتح الرابط في Safari ← اضغط زر المشاركة ← اختر «إضافة إلى الشاشة الرئيسية». وعلى أندرويد اضغط زر التثبيت في المتصفح أو من الصفحة الرئيسية."
      : "On iPhone: open in Safari → tap Share → choose 'Add to Home Screen'. On Android: tap Install in Chrome or use the install button on the Home screen.";
  }
  return lang === "ar"
    ? "أهلاً بك في رفيق مستر رغيف! أعمل حالياً في وضع محاكاة تجريبي بالردود الجاهزة. اسألني عن ساعات العمل 24/7، خدمة السيارات، واتساب 0539929495، أو تثبيت التطبيق — أو جرّب اختبار «اكتشف رغيفك»!"
    : "Welcome to Rafiq! I'm currently running in scripted demo mode (live AI requires backend API setup). Ask me about 24-hour service, Drive-Thru, WhatsApp 0539929495, or installing the app—or try the Taste Quiz!";
}