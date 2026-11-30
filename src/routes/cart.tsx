import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { Car, CheckCircle2, Loader2, MessageCircle, Minus, Plus, ShoppingBag, Sparkles, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BRAND_INFO, buildWhatsAppUrl, formatSar } from "@/data/catalogue";
import { calculateEntryUnitPrice, useAppStore } from "@/lib/app-store";
import { supabaseRpc } from "@/lib/supabase";
import type { CatalogueProduct } from "@/lib/catalogue-service";
import { OrderTracker } from "@/components/OrderTracker";
import { getCustomerMessage } from "@/lib/customer-messages";

export const Route = createFileRoute("/cart")({ component: CartPage });

type HandoffMethod = "drive_thru" | "pickup";

interface PlaceOrderResult {
  success: boolean;
  order_ref?: string;
  tracking_token?: string;
  subtotal?: number;
  total?: number;
  currency?: string;
}

const COMPLIMENTS = [
  "كأنه اختيارك ويا زين اختيارك.. واضح إنك راعي مزاج عالي ✨",
  "ذوقك يفوز! اختيار موفق بكل تفاصيله وبألف عافية مقدماً 💛",
  "يا سلام على هالذائقة، تشكيلة تفتح النفس 💚",
  "واضح إنك فاهم في الأكل الصح وعارف تختار 🥪🔥",
  "اختيار يليق بمزاجك.. جاهزين نحضّر لك وجبتك بكل حب 👌",
  "يا زين ما اخترت! ذوقك رفيع وتشكيلتك تفتح النفس 💚",
];

function getProductName(product: CatalogueProduct, lang: "ar" | "en") {
  return lang === "en" ? product.name_en || product.name_ar : product.name_ar;
}

function getOptionName(option: { name_ar: string; name_en: string | null }, lang: "ar" | "en") {
  return lang === "en" ? option.name_en || option.name_ar : option.name_ar;
}

function getCartProductDetails(product: CatalogueProduct, optionValueIds: string[], lang: "ar" | "en") {
  const selectedIds = new Set(optionValueIds);
  return product.option_groups.flatMap((group) =>
    group.values
      .filter((value) => selectedIds.has(value.id))
      .map((value) => ({ groupName: getOptionName(group, lang), valueName: getOptionName(value, lang) })),
  );
}

function CartPage() {
  const { lang, cart, catalogue, catalogueLoading, catalogueError, refreshCatalogue, subtotalSar, updateCartQuantity, removeCartItem, clearCart } = useAppStore();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [handoff, setHandoff] = useState<HandoffMethod>("drive_thru");
  const [carDetails, setCarDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [orderSummary, setOrderSummary] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [trackingToken, setTrackingToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [round, setRound] = useState(0);
const compliment = useMemo(() => getCustomerMessage("cart_complete"), [round, cart.length]);


  const productsById = useMemo(() => {
    const map = new Map<string, CatalogueProduct>();
    for (const product of catalogue?.products ?? []) map.set(product.id, product);
    return map;
  }, [catalogue]);

  const cartIsValid = useMemo(() => {
    if (!catalogue || cart.length === 0 || cart.length > 30) return false;
    return cart.every((entry) => {
      const product = productsById.get(entry.itemId);
      if (!product || !Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 20) return false;
      const selectedIds = new Set(entry.optionValueIds);
      const validOptionIds = new Set(product.option_groups.flatMap((group) => group.values.map((value) => value.id)));
      if (entry.optionValueIds.some((id) => !validOptionIds.has(id)) || selectedIds.size !== entry.optionValueIds.length) return false;
      const validAddonIds = new Set(catalogue.addons.map((addon) => addon.id));
      if (entry.addonIds.some((id) => !validAddonIds.has(id)) || new Set(entry.addonIds).size !== entry.addonIds.length) return false;
      for (const group of product.option_groups) {
        const selectedCount = group.values.filter((value) => selectedIds.has(value.id)).length;
        if (group.is_required && selectedCount < Math.max(1, group.min_select)) return false;
        if (selectedCount < group.min_select || selectedCount > group.max_select) return false;
      }
      return true;
    });
  }, [catalogue, cart, productsById]);

  const getEntryDescription = (entry: (typeof cart)[number]): string => {
    if (!catalogue) return "";
    const product = productsById.get(entry.itemId);
    if (!product) return "";
    const selectedOptions = getCartProductDetails(product, entry.optionValueIds, lang);
    const selectedAddons = entry.addonIds
      .map((id) => catalogue.addons.find((addon) => addon.id === id))
      .filter((addon): addon is NonNullable<typeof addon> => Boolean(addon))
      .map((addon) => (lang === "en" ? addon.name_en || addon.name_ar : addon.name_ar));
    return [...selectedOptions.map((option) => `${option.groupName}: ${option.valueName}`), ...selectedAddons].join("، ");
  };

  const handleOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (catalogueLoading) return void toast.error("انتظر حتى يكتمل تحميل الأصناف.");
    if (!catalogue || catalogueError) return void toast.error("تعذر تحميل الأصناف. حدّث البيانات وحاول مرة أخرى.");
    if (cart.length === 0 || !cartIsValid) return void toast.error("توجد مشكلة في أحد عناصر السلة. راجع السلة وحاول مجدداً.");
    if (!Number.isFinite(subtotalSar) || subtotalSar <= 0) return void toast.error("تعذر التحقق من إجمالي الطلب.");

    const customerName = name.trim();
    const customerPhone = mobile.trim();
    const cleanCarDetails = carDetails.trim();
    const cleanNotes = notes.trim();

    if (customerName.length < 2 || customerName.length > 100) return void toast.error("الرجاء إدخال اسم صحيح من حرفين إلى 100 حرف.");
    if (!/^(05\d{8}|\+9665\d{8})$/.test(customerPhone)) return void toast.error("أدخل رقم جوال سعودي صحيح يبدأ بـ 05 أو +9665.");
    if (handoff === "drive_thru" && cleanCarDetails.length > 120) return void toast.error("تفاصيل السيارة يجب ألا تتجاوز 120 حرفاً.");
    if (cleanNotes.length > 1000) return void toast.error("الملاحظات يجب ألا تتجاوز 1000 حرف.");

    const items = cart.map((entry) => ({
      product_id: entry.itemId,
      quantity: entry.quantity,
      option_value_ids: entry.optionValueIds,
      addon_ids: entry.addonIds,
      notes: entry.notes.trim(),
    }));

    const currentRequestId = requestId || crypto.randomUUID();
    setRequestId(currentRequestId);
    setIsSubmitting(true);

    try {
      const result = await supabaseRpc<PlaceOrderResult | PlaceOrderResult[]>("place_order", {
        p_request_id: currentRequestId,
        p_customer_name: customerName,
        p_customer_phone: customerPhone,
        p_items: items,
        p_handoff_method: handoff,
        p_car_details: handoff === "drive_thru" ? cleanCarDetails || null : null,
        p_notes: cleanNotes || null,
      });

      const response = Array.isArray(result) ? result[0] : result;
      if (!response || response.success !== true || typeof response.order_ref !== "string" || !response.order_ref.trim()) {
        throw new Error("لم يتم تأكيد تسجيل الطلب من قاعدة البيانات.");
      }

      if (typeof response.tracking_token !== "string" || response.tracking_token.length < 40) {
        throw new Error("تم تسجيل الطلب دون استلام رمز التتبّع.");
      }

      const registeredOrderRef = response.order_ref.trim();
      const serverTotal = typeof response.total === "number" && Number.isFinite(response.total) ? response.total : subtotalSar;
      const handoffLabel = handoff === "drive_thru" ? "خدمة السيارات (Drive-Thru)" : "استلام من الفرع";

      const summary = [
        `طلب جديد #${registeredOrderRef} — ${BRAND_INFO.nameAr} 🥪`,
        `الاسم: ${customerName}`,
        `الجوال: ${customerPhone}`,
        `الاستلام: ${handoffLabel}`,
        handoff === "drive_thru" && cleanCarDetails ? `السيارة: ${cleanCarDetails}` : null,
        "------------------",
        ...cart.map((entry) => {
          const product = productsById.get(entry.itemId);
          if (!product) throw new Error("تعذر تجهيز تفاصيل أحد المنتجات.");
          const productName = getProductName(product, lang);
          const details = getEntryDescription(entry);
          return [
            `• ${entry.quantity} × ${productName}`,
            details ? `  الاختيارات: ${details}` : null,
            entry.notes.trim() ? `  ملاحظات الصنف: ${entry.notes.trim()}` : null,
          ].filter(Boolean).join("\n");
        }),
        "------------------",
        `الإجمالي: ${formatSar(serverTotal, lang)}`,
        cleanNotes ? `ملاحظات الطلب: ${cleanNotes}` : null,
      ].filter(Boolean).join("\n");

      setOrderRef(registeredOrderRef);
      setTrackingToken(response.tracking_token);
      setOrderSummary(summary);
      clearCart();
      setRequestId(null);
      setRound((value) => value + 1)
        toast.success(`تم تسجيل طلبك بنجاح. رقم الطلب: ${registeredOrderRef} — ${getCustomerMessage("order_confirmed")}`);

    } catch (error) {
      const message = error instanceof Error ? error.message : "تعذر تسجيل الطلب حالياً.";
      toast.error(`${message} لم يتم تأكيد الطلب. يمكنك المحاولة مجدداً.`);
    } finally {
      setIsSubmitting(false);
    }
  };
  if (catalogueLoading && !catalogue) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="surface-card space-y-4 p-8">
          <Loader2 className="mx-auto size-10 animate-spin text-primary" />
          <h1 className="text-xl font-extrabold">جارٍ تحميل بيانات الأصناف...</h1>
        </div>
      </div>
    );
  }

  if (catalogueError && !catalogue) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="surface-card space-y-4 p-8">
          <ShoppingBag className="mx-auto size-10 text-destructive" />
          <h1 className="text-xl font-extrabold">تعذر تحميل بيانات الأصناف</h1>
          <p className="text-sm text-muted-foreground">{catalogueError}</p>
          <Button type="button" onClick={() => void refreshCatalogue()}>إعادة المحاولة</Button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl space-y-5 px-4 py-14 text-center">
        <div className="surface-card space-y-4 p-8">
          {orderSummary ? (
            <>
              <CheckCircle2 className="mx-auto size-12 text-primary" />
              <h1 className="text-2xl font-extrabold">تم تسجيل طلبك بنجاح</h1>
              <p className="font-bold text-primary">رقم الطلب: {orderRef}</p>
              <p className="text-sm text-muted-foreground">تم حفظ طلبك في النظام. يمكنك الآن إرسال تفاصيله عبر واتساب.</p>
              <Button asChild size="lg" className="w-full gap-2">
                <a href={buildWhatsAppUrl(orderSummary)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4" />
                  إرسال تفاصيل الطلب عبر واتساب
                </a>
              </Button>
            </>
          ) : (
            <>
              <ShoppingBag className="mx-auto size-10 text-primary" />
              <h1 className="text-2xl font-extrabold">السلة فارغة حالياً</h1>
              <Button asChild size="lg"><Link to="/browse">تصفح الأصناف الآن</Link></Button>
            </>
          )}
        </div>
        <OrderTracker initialToken={trackingToken} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">السلة وإتمام الطلب</h1>
        <Button type="button" variant="ghost" size="sm" disabled={isSubmitting} onClick={() => { clearCart(); setOrderSummary(null); setOrderRef(null); setTrackingToken(null); setRequestId(null); }} className="text-destructive">إفراغ السلة</Button>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3">
        <Sparkles className="size-5 shrink-0 text-gold" />
        <p className="text-sm font-bold">{compliment}</p>
      </div>

      {!cartIsValid && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm font-semibold text-destructive">
          توجد عناصر غير متوافقة مع بيانات الكتالوج الحالية. لا يمكن إرسال الطلب حتى تتم مراجعة هذه العناصر.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-7">
          {cart.map((entry) => {
            const product = productsById.get(entry.itemId);
            if (!product) {
              return (
                <div key={entry.key} className="surface-card space-y-2 p-4">
                  <p className="font-bold text-destructive">تعذر العثور على هذا المنتج في الكتالوج.</p>
                  <Button type="button" variant="outline" size="sm" disabled={isSubmitting} onClick={() => removeCartItem(entry.key)}>إزالة العنصر</Button>
                </div>
              );
            }
            const unitPrice = calculateEntryUnitPrice(entry, catalogue);
            const selectedDetails = getEntryDescription(entry);
            return (
              <div key={entry.key} className="surface-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-bold">{getProductName(product, lang)}</p>
                  {selectedDetails && <p className="text-xs leading-6 text-muted-foreground">{selectedDetails}</p>}
                  {entry.notes.trim() && <p className="text-xs text-muted-foreground">ملاحظات: {entry.notes}</p>}
                  <p className="text-sm font-bold text-primary">{formatSar(unitPrice * entry.quantity, lang)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button type="button" variant="outline" size="icon" disabled={isSubmitting} aria-label="تقليل الكمية" onClick={() => updateCartQuantity(entry.key, -1)}><Minus className="size-3.5" /></Button>
                  <span className="min-w-7 text-center font-bold">{entry.quantity}</span>
                  <Button type="button" variant="outline" size="icon" disabled={isSubmitting || entry.quantity >= 20} aria-label="زيادة الكمية" onClick={() => updateCartQuantity(entry.key, 1)}><Plus className="size-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" disabled={isSubmitting} aria-label="حذف المنتج" onClick={() => removeCartItem(entry.key)} className="text-destructive"><Trash2 className="size-4" /></Button>
                </div>
              </div>
            );
          })}
          <div className="surface-card flex items-center justify-between gap-3 p-4 font-extrabold">
            <span>الإجمالي الكلي</span>
            <span className="text-lg text-primary">{formatSar(subtotalSar, lang)}</span>
          </div>
        </section>

        <section className="surface-card p-5 lg:col-span-5">
          <form onSubmit={handleOrder} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={isSubmitting} onClick={() => setHandoff("drive_thru")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold ${handoff === "drive_thru" ? "bg-primary text-primary-foreground" : ""}`}><Car className="size-4" />خدمة السيارات</button>
              <button type="button" disabled={isSubmitting} onClick={() => setHandoff("pickup")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold ${handoff === "pickup" ? "bg-primary text-primary-foreground" : ""}`}><Store className="size-4" />استلام من الفرع</button>
            </div>
            <div><Label htmlFor="customer-name">الاسم</Label><Input id="customer-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="اكتب اسمك" maxLength={100} required disabled={isSubmitting} /></div>
            <div><Label htmlFor="customer-mobile">رقم الجوال</Label><Input id="customer-mobile" type="tel" inputMode="tel" dir="ltr" value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="05XXXXXXXX" maxLength={13} required disabled={isSubmitting} /></div>
            {handoff === "drive_thru" && <div><Label htmlFor="car-details">وصف السيارة (اختياري)</Label><Input id="car-details" value={carDetails} onChange={(event) => setCarDetails(event.target.value)} placeholder="مثال: كامري أبيض" maxLength={120} disabled={isSubmitting} /></div>}
            <div><Label htmlFor="order-notes">ملاحظات إضافية</Label><Textarea id="order-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="أي ملاحظات على الطلب..." maxLength={1000} disabled={isSubmitting} /></div>
            <Button type="submit" size="lg" disabled={isSubmitting || catalogueLoading || !catalogue || !cartIsValid} className="w-full gap-2">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <MessageCircle className="size-4" />}
              {isSubmitting ? "جارٍ إرسال الطلب..." : "إتمام الطلب وإرساله عبر واتساب"}
            </Button>
          </form>
        </section>
        <OrderTracker initialToken={trackingToken} />
      </div>
    </div>
  );
}
