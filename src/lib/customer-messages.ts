export type MessageStage =
  | "welcome"
  | "selection"
  | "add_to_cart"
  | "cart_complete"
  | "order_confirmed"
  | "preparing"
  | "delivered";

const messages: Record<MessageStage, string[]> = {
  welcome: [
    "يا هلا بك، نورت مستر رغيف!",
    "وجودك يسعدنا، خذ راحتك واختار اللي يعجبك",
    "أهلاً بذوقك الجميل!",
    "بداية حلوة لاختيار أحلى",
    "نورتنا، وسعيدين بزيارتك",
    "يا مرحبا بمن اختارنا",
    "حياك الله، يومك صار ألذ!",
    "أهلاً بك، اختيارك يسعدنا",
    "مكانك محفوظ بين أهل الذوق",
    "سعداء إنك هنا اليوم"
  ],

  selection: [
    "واضح إن ذوقك مميز!",
    "اختيار جميل، يبدو أنك تعرف وش تحب",
    "عينك على الأشياء الحلوة",
    "ذوقك يستاهل المدح",
    "اختيار يفتح النفس!",
    "واضح أنك تعرف تختار",
    "كل اختيار منك له حكاية",
    "يا سلام على حسن الاختيار",
    "ذوق راقٍ من أول اختيار",
    "شكلك اليوم ناوي تدلل نفسك"
  ],

  add_to_cart: [
    "اختيار موفق، تستاهل كل خير!",
    "أضفت اختياراً يليق بذوقك",
    "يا سلام، سلتك بدأت تحلى!",
    "ذوقك اليوم في القمة",
    "اختيار جميل، كمل براحتك",
    "كل إضافة تزيد الاختيار جمالاً",
    "واضح أنك تعرف وش يسعدك",
    "خطوة موفقة!",
    "اختياراتك تبشر بالخير",
    "استمر، اختياراتك جميلة"
  ],

  cart_complete: [
    "سلتك صارت جميلة مثلك!",
    "اختياراتك اليوم تستحق التصفيق",
    "واضح أنك رتبت طلبك بذوق",
    "باقي خطوة ونجهز لك كل شيء",
    "اختيارات موفقة من البداية للنهاية",
    "ذوقك جمع أشياء جميلة",
    "طلبك صار جاهز للخطوة التالية",
    "اختيارك يسعدنا، شكراً لك"
  ],

  order_confirmed: [
    "تم تأكيد طلبك، شكراً لثقتك!",
    "طلبك وصلنا، وبدأنا نهتم بتفاصيله",
    "اختيارك عندنا بأعيننا",
    "شكراً لأنك اخترت مستر رغيف",
    "طلبك تأكد، ونجهزه بكل اهتمام",
    "ثقتك غالية علينا",
    "أبشر، طلبك في الطريق للتجهيز",
    "سعداء بطلبك، وشكراً لك"
  ],

  preparing: [
    "طلبك تحت التجهيز بكل اهتمام",
    "نجهز لك اختيارك بكل حب",
    "شوي ويكون طلبك جاهز!",
    "نعطي طلبك حقه من الاهتمام",
    "طلبك يقترب من لحظة الاستلام",
    "كل شيء يمشي عشان تستمتع بطلبك",
    "قربنا نخلص، شكراً لصبرك",
    "طلبك يستاهل نجهزه بإتقان"
  ],

  delivered: [
    "بالعافية عليك، وننتظرك دائماً!",
    "عساها لحظات لذيذة، شكراً لك",
    "نورتنا اليوم، ونشوفك على خير",
    "نتمنى لك تجربة تسعدك",
    "بالعافية، وذوقك دائماً جميل",
    "شكراً لاختيارك مستر رغيف",
    "سعداء بخدمتك، وننتظرك مرة ثانية",
    "عساك استمتعت باختيارك!"
  ]
};

const STORAGE_KEY = "mr-rghif-customer-message-history";

export function getCustomerMessage(
  stage: MessageStage,
  customerId = "guest"
): string {
  const list = messages[stage];

  if (!list?.length) return "";

  if (typeof window === "undefined") {
    return list[0];
  }

  try {
    const history = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );

    const key = `${customerId}:${stage}`;
    const previous = history[key] || [];

    const available = list.filter(
      (message) => !previous.includes(message)
    );

    const pool = available.length ? available : list;
    const selected = pool[
      Math.floor(Math.random() * pool.length)
    ];

    history[key] = [
      ...previous,
      selected
    ].slice(-list.length);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(history)
    );

    return selected;
  } catch {
    return list[Math.floor(Math.random() * list.length)];
  }
}
