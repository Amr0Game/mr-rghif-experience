import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Car, MessageCircle, Minus, Plus, ShoppingBag, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DemoNotice } from "@/components/DemoNotice";
import {
  BREAD_OPTIONS,
  BRAND_INFO,
  SAMPLE_ADDONS,
  SPICE_OPTIONS,
  buildWhatsAppUrl,
  formatSar,
  getSampleItemById,
} from "@/data/catalogue";
import { calculateEntryUnitPrice, useAppStore } from "@/lib/app-store";

const checkoutPreviewSchema = z.object({
  name: z.string().trim().min(2, "name_short").max(80, "name_long"),
  mobile: z
    .string()
    .trim()
    .regex(/^(05\d{8}|\+9665\d{8})$/, "mobile_invalid"),
  handoff: z.enum(["drive-thru", "pickup"]),
  carDetails: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(250).optional(),
});

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "السلة ومعاينة الطلب | مستر رغيف — MR RGHIF" },
      { name: "description", content: "راجع السلة التجريبية ومعاينة نموذج الاستلام أو خدمة السيارات في مستر رغيف." },
      { property: "og:title", content: "السلة ومعاينة الطلب | مستر رغيف — MR RGHIF" },
      { property: "og:description", content: "راجع السلة التجريبية ومعاينة نموذج الاستلام أو خدمة السيارات في مستر رغيف." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lang, cart, subtotalSar, updateCartQuantity, removeCartItem, clearCart } = useAppStore();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [handoff, setHandoff] = useState<"drive-thru" | "pickup">("drive-thru");
  const [carDetails, setCarDetails] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewSummary, setPreviewSummary] = useState<string | null>(null);

  const handleValidatePreview = (e: React.FormEvent) => {
    e.preventDefault();
    const result = checkoutPreviewSchema.safeParse({
      name,
      mobile,
      handoff,
      carDetails,
      notes,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = String(issue.path[0] ?? "form");
        if (issue.message === "name_short") {
          nextErrors[field] = lang === "ar" ? "الرجاء إدخال الاسم (حرفان على الأقل)." : "Please enter your name (at least 2 characters).";
        } else if (issue.message === "mobile_invalid") {
          nextErrors[field] =
            lang === "ar"
              ? "أدخل رقم جوال سعودي صحيح (مثال: 05XXXXXXXX)."
              : "Enter a valid Saudi mobile number (e.g. 05XXXXXXXX).";
        } else {
          nextErrors[field] = lang === "ar" ? "يرجى التحقق من هذا الحقل." : "Please check this field.";
        }
      }
      setErrors(nextErrors);
      setPreviewSummary(null);
      return;
    }

    setErrors({});
    const lines = cart.map((entry) => {
      const item = getSampleItemById(entry.itemId);
      return `- ${entry.quantity}x ${item ? item.name[lang] : entry.itemId}`;
    });
    const modeLabel =
      result.data.handoff === "drive-thru"
        ? lang === "ar"
          ? "خدمة السيارات (Drive-Thru)"
          : "Drive-Thru"
        : lang === "ar"
          ? "استلام من الفرع"
          : "Branch Pickup";
    const summary = [
      lang === "ar" ? "معاينة تجريبية (لم يُرسل طلب فعلي):" : "Demo Preview (No real order submitted):",
      `${lang === "ar" ? "الاسم" : "Name"}: ${result.data.name}`,
      `${lang === "ar" ? "الجوال" : "Mobile"}: ${result.data.mobile}`,
      `${lang === "ar" ? "الاستلام" : "Handoff"}: ${modeLabel}`,
      result.data.carDetails ? `${lang === "ar" ? "السيارة" : "Vehicle"}: ${result.data.carDetails}` : null,
      ...lines,
      `${lang === "ar" ? "الإجمالي التجريبي" : "Sample Total"}: ${formatSar(subtotalSar, lang)}`,
      result.data.notes ? `${lang === "ar" ? "ملاحظات" : "Notes"}: ${result.data.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    setPreviewSummary(summary);
    toast.info(
      lang === "ar"
        ? "تم التحقق من نموذج المعاينة — لم يُرسل أي طلب فعلي ولم يتم الدفع."
        : "Preview validated — no real order was submitted and no payment was processed.",
    );
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="surface-card space-y-4 p-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">
            {lang === "ar" ? "السلة فارغة حالياً" : "Your cart is currently empty"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {lang === "ar"
              ? "تصفح النماذج التجريبية وأضف رغيفك المفضل لتجربة السلة ونموذج الاستلام."
              : "Browse our sample placeholders and add items to test the cart and checkout preview."}
          </p>
          <Button asChild size="lg">
            <Link to="/browse">{lang === "ar" ? "تصفح الأصناف" : "Browse Selection"}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-foreground">
          {lang === "ar" ? "السلة ومعاينة الطلب" : "Cart & Checkout Preview"}
        </h1>
        <Button variant="ghost" size="sm" onClick={clearCart} className="text-destructive hover:text-destructive">
          {lang === "ar" ? "إفراغ السلة" : "Clear Cart"}
        </Button>
      </div>

      <DemoNotice
        title={lang === "ar" ? "وضع معاينة فقط — لا يتم إرسال طلبات أو قبول دفع فعلي" : "Preview Only — No Live Order Submission or Payment"}
        body={
          lang === "ar"
            ? "هذا النموذج يوضح تجربة الطلب والاستلام لعملاء مستر رغيف فقط. لا يتم إرسال طلب للمطبخ أو معالجة أي دفع حتى يتم ربط الخادم وبوابة الدفع."
            : "This form previews the customer checkout experience only. No order is sent to the kitchen and no payment is processed until a backend and payment gateway are connected."
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-7">
          {cart.map((entry) => {
            const item = getSampleItemById(entry.itemId);
            if (!item) return null;
            const unitPrice = calculateEntryUnitPrice(entry);
            const breadLabel = BREAD_OPTIONS.find((b) => b.id === entry.breadId)?.label[lang];
            const spiceLabel = SPICE_OPTIONS.find((s) => s.id === entry.spiceId)?.label[lang];
            const addonLabels = entry.addonIds
              .map((id) => SAMPLE_ADDONS.find((a) => a.id === id)?.label[lang])
              .filter(Boolean);

            return (
              <div key={entry.key} className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="font-bold text-foreground">{item.name[lang]}</p>
                  {(breadLabel || spiceLabel || addonLabels.length > 0) && (
                    <p className="text-xs text-muted-foreground">
                      {[breadLabel, spiceLabel, ...addonLabels].filter(Boolean).join(" • ")}
                    </p>
                  )}
                  {entry.notes && (
                    <p className="text-xs italic text-muted-foreground">
                      {lang === "ar" ? `ملاحظة: ${entry.notes}` : `Note: ${entry.notes}`}
                    </p>
                  )}
                  <p className="text-sm font-bold text-primary">
                    {formatSar(unitPrice * entry.quantity, lang)}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => updateCartQuantity(entry.key, -1)}
                    aria-label={lang === "ar" ? "تقليل" : "Decrease"}
                  >
                    <Minus className="size-3.5" />
                  </Button>
                  <span className="min-w-7 text-center font-bold">{entry.quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => updateCartQuantity(entry.key, 1)}
                    aria-label={lang === "ar" ? "زيادة" : "Increase"}
                  >
                    <Plus className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCartItem(entry.key)}
                    aria-label={lang === "ar" ? "حذف" : "Remove"}
                    className="text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            );
          })}

          <div className="surface-card flex items-center justify-between p-5">
            <span className="text-base font-bold text-foreground">
              {lang === "ar" ? "الإجمالي التجريبي (شامل النماذج)" : "Sample Total"}
            </span>
            <span className="text-xl font-extrabold text-primary">{formatSar(subtotalSar, lang)}</span>
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-foreground">
            {lang === "ar" ? "بيانات الاستلام (معاينة)" : "Handoff Details (Preview)"}
          </h2>
          <form onSubmit={handleValidatePreview} className="mt-4 space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHandoff("drive-thru")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  handoff === "drive-thru"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground"
                }`}
              >
                <Car className="size-4" />
                {lang === "ar" ? "خدمة السيارات" : "Drive-Thru"}
              </button>
              <button
                type="button"
                onClick={() => setHandoff("pickup")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  handoff === "pickup"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground"
                }`}
              >
                <Store className="size-4" />
                {lang === "ar" ? "استلام من الفرع" : "Branch Pickup"}
              </button>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="checkout-name">{lang === "ar" ? "الاسم" : "Full Name"}</Label>
              <Input
                id="checkout-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === "ar" ? "مثال: عبدالله العتيبي" : "e.g. Abdullah"}
              />
              {errors["name"] && <p className="text-xs text-destructive">{errors["name"]}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="checkout-mobile">{lang === "ar" ? "رقم الجوال السعودي" : "Saudi Mobile Number"}</Label>
              <Input
                id="checkout-mobile"
                type="tel"
                dir="ltr"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="05XXXXXXXX"
              />
              {errors["mobile"] && <p className="text-xs text-destructive">{errors["mobile"]}</p>}
            </div>

            {handoff === "drive-thru" && (
              <div className="space-y-1.5">
                <Label htmlFor="checkout-car">
                  {lang === "ar" ? "وصف السيارة (اختياري)" : "Vehicle color / model (optional)"}
                </Label>
                <Input
                  id="checkout-car"
                  value={carDetails}
                  onChange={(e) => setCarDetails(e.target.value)}
                  placeholder={lang === "ar" ? "مثال: كامري أبيض" : "e.g. White Sedan"}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="checkout-notes">{lang === "ar" ? "ملاحظات إضافية" : "Order Notes"}</Label>
              <Textarea
                id="checkout-notes"
                maxLength={250}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={lang === "ar" ? "أي ملاحظات للاستلام..." : "Any handoff notes..."}
              />
            </div>

            <Button type="submit" size="lg" className="w-full">
              {lang === "ar" ? "معاينة ملخص الطلب (بدون إرسال فعلي)" : "Preview Order Summary (Demo Only)"}
            </Button>
          </form>

          {previewSummary && (
            <div className="mt-4 space-y-3 rounded-xl border border-demo-border bg-demo-bg p-4 text-sm text-demo-foreground">
              <p className="font-bold">
                {lang === "ar"
                  ? "تنبيه: لم يتم إرسال طلب فعلي أو خصم أي مبلغ."
                  : "Notice: No real order was placed and no payment was charged."}
              </p>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed opacity-90">
                {previewSummary}
              </pre>
              <Button asChild variant="outline" size="sm" className="w-full gap-2">
                <a href={buildWhatsAppUrl(previewSummary)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4" />
                  {lang === "ar"
                    ? `تواصل عبر واتساب ${BRAND_INFO.whatsappLocal}`
                    : `Message WhatsApp ${BRAND_INFO.whatsappLocal}`}
                </a>
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}