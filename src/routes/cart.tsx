import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Car, CheckCircle2, Loader2, MessageCircle, Minus, Plus, ShoppingBag, Sparkles, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BREAD_OPTIONS, BRAND_INFO, SAMPLE_ADDONS, SPICE_OPTIONS, buildWhatsAppUrl, formatSar, getSampleItemById } from "@/data/catalogue";
import { calculateEntryUnitPrice, useAppStore } from "@/lib/app-store";
import { OrderTracker } from "@/components/OrderTracker";

const SUPABASE_URL = "https://sgzijotnawjzcewymovr.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_A-oEvmWuAKv6Qkg2nmWSfA_3UceDk8D";

const COMPLIMENTS = [
  "كأنه اختيارك ويا زين اختيارك.. واضح إنك راعي مزاج عالي ✨",
  "ذوقك يفوز! اختيار موفق بكل تفاصيله وبألف عافية مقدماً 💛",
  "يا سلام على هالذائقة، تشكيلة تفتح النفس وتضرب في الصميم 💚",
  "واضح إنك فاهم في الأكل الصح وعارف تختار 🥪🔥",
  "اختيار يليق بمزاجك.. جاهزين نحضّر لك وجبتك الساخنة بكل حب 👌",
  "هذي التشكيلة اللي ينقال عنها: تسلم يد من اختار وطلب 🌟",
  "اختيار ولا أروع.. كأن الشيف اختاره لك خصيصاً 🥪✨",
  "يا زين ما اخترت! ذوقك رفيع وتشكيلتك تفتح النفس من أول لقمة 💚",
];

export const Route = createFileRoute("/cart")({ component: CartPage });

function CartPage() {
  const { lang, cart, subtotalSar, updateCartQuantity, removeCartItem, clearCart } = useAppStore();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [handoff, setHandoff] = useState<"drive-thru" | "pickup">("drive-thru");
  const [carDetails, setCarDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [orderSummary, setOrderSummary] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [round, setRound] = useState(0);

  const compliment = useMemo(() => COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)], [round]);

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error("الرجاء إدخال الاسم");
    if (!/^(05\d{8}|\+9665\d{8})$/.test(mobile.trim())) return toast.error("أدخل رقم جوال صحيح يبدأ بـ 05");

    setIsSubmitting(true);
    const items = cart.map((entry) => {
      const item = getSampleItemById(entry.itemId);
      const extras = [
        BREAD_OPTIONS.find((b) => b.id === entry.breadId)?.label[lang],
        SPICE_OPTIONS.find((s) => s.id === entry.spiceId)?.label[lang],
        ...entry.addonIds.map((id) => SAMPLE_ADDONS.find((a) => a.id === id)?.label[lang]),
      ].filter(Boolean).join("، ");
      const title = item ? item.name[lang] : entry.itemId;
      return { id: entry.itemId, name: extras ? `${title} (${extras})` : title, qty: entry.quantity, price: calculateEntryUnitPrice(entry), notes: entry.notes || "" };
    });

    const modeLabel = handoff === "drive-thru" ? "خدمة السيارات (Drive-Thru)" : "استلام من الفرع";
    const fullNotes = [modeLabel, carDetails && `السيارة: ${carDetails}`, notes && `ملاحظات: ${notes}`].filter(Boolean).join(" | ");
    let ref = "";

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/place_order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ p_customer_name: name.trim(), p_customer_phone: mobile.trim(), p_items: items, p_total: subtotalSar, p_notes: fullNotes }),
      });
      if (res.ok) {
        const data = await res.json();
        ref = typeof data === "string" ? data : data?.ref || data?.order_ref || data?.id || "";
      }
    } catch {}
    setIsSubmitting(false);
    setOrderRef(ref || null);

    const summary = [
      ref ? `طلب جديد #${ref} — مستر رغيف 🥪` : "طلب جديد — مستر رغيف 🥪",
      `الاسم: ${name.trim()}`,
      `الجوال: ${mobile.trim()}`,
      `الاستلام: ${modeLabel}`,
      carDetails ? `السيارة: ${carDetails.trim()}` : null,
      "------------------",
      ...items.map((i) => `• ${i.qty}× ${i.name}${i.notes ? ` (${i.notes})` : ""}`),
      "------------------",
      `الإجمالي: ${formatSar(subtotalSar, lang)}`,
      notes ? `ملاحظات: ${notes.trim()}` : null,
    ].filter(Boolean).join("\n");

    setOrderSummary(summary);
    setRound((r) => r + 1);
    toast.success("تم إرسال طلبك للوحة الإدارة! جارٍ فتح واتساب...");
    window.open(buildWhatsAppUrl(summary), "_blank", "noopener,noreferrer");
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="surface-card space-y-4 p-8">
          <ShoppingBag className="mx-auto size-10 text-primary" />
          <h1 className="text-2xl font-extrabold">السلة فارغة حالياً</h1>
          <Button asChild size="lg"><Link to="/browse">تصفح المنيو الآن</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">السلة وإتمام الطلب</h1>
        <Button variant="ghost" size="sm" onClick={() => { clearCart(); setOrderSummary(null); setRound((r) => r + 1); }} className="text-destructive">إفراغ السلة</Button>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3">
        <Sparkles className="size-5 shrink-0 text-gold" />
        <p className="text-sm font-bold">{compliment}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-7">
          {cart.map((entry) => {
            const item = getSampleItemById(entry.itemId);
            if (!item) return null;
            return (
              <div key={entry.key} className="surface-card flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-bold">{item.name[lang]}</p>
                  <p className="text-sm font-bold text-primary">{formatSar(calculateEntryUnitPrice(entry) * entry.quantity, lang)}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button type="button" variant="outline" size="icon" onClick={() => updateCartQuantity(entry.key, -1)}><Minus className="size-3.5" /></Button>
                  <span className="min-w-6 text-center font-bold">{entry.quantity}</span>
                  <Button type="button" variant="outline" size="icon" onClick={() => updateCartQuantity(entry.key, 1)}><Plus className="size-3.5" /></Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeCartItem(entry.key)} className="text-destructive"><Trash2 className="size-4" /></Button>
                </div>
              </div>
            );
          })}
          <div className="surface-card flex items-center justify-between p-4 font-extrabold">
            <span>الإجمالي الكلي</span>
            <span className="text-lg text-primary">{formatSar(subtotalSar, lang)}</span>
          </div>
        </section>

        <section className="surface-card p-5 lg:col-span-5">
          <form onSubmit={handleOrder} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setHandoff("drive-thru")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold ${handoff === "drive-thru" ? "bg-primary text-primary-foreground" : ""}`}><Car className="size-4" />خدمة السيارات</button>
              <button type="button" onClick={() => setHandoff("pickup")} className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold ${handoff === "pickup" ? "bg-primary text-primary-foreground" : ""}`}><Store className="size-4" />استلام من الفرع</button>
            </div>
            <div><Label>الاسم</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="اكتب اسمك" /></div>
            <div><Label>رقم الجوال</Label><Input type="tel" dir="ltr" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="05XXXXXXXX" /></div>
            {handoff === "drive-thru" && <div><Label>وصف السيارة (اختياري)</Label><Input value={carDetails} onChange={(e) => setCarDetails(e.target.value)} placeholder="مثال: كامري أبيض" /></div>}
            <div><Label>ملاحظات إضافية</Label><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="أي ملاحظات..." /></div>
            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full gap-2">
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <MessageCircle className="size-4" />}
              {isSubmitting ? "جارٍ الإرسال..." : "إتمام الطلب وإرساله عبر واتساب"}
            </Button>
          </form>

          {orderSummary && (
            <div className="mt-4 space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-primary"><CheckCircle2 className="size-4" />{orderRef ? `تم تسجيل طلبك (#${orderRef}) في لوحة الإدارة` : "تم تجهيز طلبك!"}</p>
              <Button asChild variant="outline" size="sm" className="w-full gap-2">
                <a href={buildWhatsAppUrl(orderSummary)} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" />إرسال عبر واتساب {BRAND_INFO.whatsappLocal}</a>
              </Button>
            </div>
          )}
        </section>
    
      <OrderTracker initialRef={orderRef} />
</div>
    </div>
  );
}
