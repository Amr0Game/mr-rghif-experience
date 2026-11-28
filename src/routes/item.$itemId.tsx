import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { DemoNotice } from "@/components/DemoNotice";
import {
  BREAD_OPTIONS,
  SAMPLE_ADDONS,
  SPICE_OPTIONS,
  formatSar,
  getSampleItemById,
} from "@/data/catalogue";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/item/$itemId")({
  head: ({ params }) => {
    const item = getSampleItemById(params.itemId);
    const title = item ? `${item.name.ar} | مستر رغيف` : "تفاصيل الصنف | مستر رغيف";
    return {
      meta: [
        { title },
        { name: "description", content: "تخصيص نموذج صنف تجريبي في تطبيق مستر رغيف." },
        { property: "og:title", content: title },
        { property: "og:description", content: "تخصيص نموذج صنف تجريبي في تطبيق مستر رغيف." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ItemDetailPage,
});

function ItemDetailPage() {
  const { itemId } = Route.useParams();
  const navigate = useNavigate();
  const { lang, isRtl, addToCart } = useAppStore();
  const item = getSampleItemById(itemId);

  const [breadId, setBreadId] = useState(BREAD_OPTIONS[0]?.id ?? "classic-rghif");
  const [spiceId, setSpiceId] = useState(SPICE_OPTIONS[0]?.id ?? "mild");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  if (!item) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          {lang === "ar" ? "الصنف غير موجود" : "Sample item not found"}
        </h1>
        <Button asChild className="mt-6">
          <Link to="/browse">{lang === "ar" ? "العودة للتصفح" : "Back to Browse"}</Link>
        </Button>
      </div>
    );
  }

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addonsTotal = addonIds.reduce((sum, id) => {
    const found = SAMPLE_ADDONS.find((a) => a.id === id);
    return sum + (found ? found.samplePriceSar : 0);
  }, 0);
  const lineTotal = (item.samplePriceSar + addonsTotal) * quantity;

  const handleAdd = () => {
    addToCart({
      itemId: item.id,
      quantity,
      ...(item.customizable ? { breadId, spiceId } : {}),
      addonIds,
      notes: notes.trim().slice(0, 180),
    });
    toast.success(lang === "ar" ? "تمت الإضافة إلى السلة التجريبية" : "Added to demo cart");
    void navigate({ to: "/cart" });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <Button asChild variant="ghost" size="sm" className="gap-1.5 px-2">
        <Link to="/browse">
          {isRtl ? <ArrowRight className="size-4" /> : <ArrowLeft className="size-4" />}
          {lang === "ar" ? "العودة للتصفح" : "Back to Browse"}
        </Link>
      </Button>

      <div className="surface-card space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Badge variant="outline" className="demo-pill">
              {item.tag[lang]}
            </Badge>
            <h1 className="mt-2 text-2xl font-extrabold text-foreground sm:text-3xl">
              {item.name[lang]}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.description[lang]}
            </p>
          </div>
          <p className="text-2xl font-extrabold text-primary">{formatSar(item.samplePriceSar, lang)}</p>
        </div>

        <DemoNotice
          title={lang === "ar" ? "سعر ومواصفات تجريبية" : "Sample Pricing & Options"}
          body={
            lang === "ar"
              ? "هذه الخيارات لتجربة التخصيص فقط ولا تمثل السعرات الحرارية أو الأسعار النهائية المعتمدة."
              : "These options preview the customization flow and do not represent official calories or final prices."
          }
        />

        {item.customizable && (
          <>
            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-foreground">
                {lang === "ar" ? "اختر نوع الخبز (نموذج)" : "Bread Choice (Sample)"}
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {BREAD_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBreadId(opt.id)}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      breadId === opt.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-secondary"
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-foreground">
                {lang === "ar" ? "مستوى الحرارة" : "Spice Level"}
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {SPICE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSpiceId(opt.id)}
                    className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                      spiceId === opt.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-secondary"
                    }`}
                  >
                    {opt.label[lang]}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2.5">
              <legend className="text-sm font-bold text-foreground">
                {lang === "ar" ? "إضافات اختيارية (نماذج)" : "Optional Add-ons (Sample)"}
              </legend>
              <div className="space-y-2">
                {SAMPLE_ADDONS.map((addon) => {
                  const checked = addonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
                        checked
                          ? "border-primary bg-secondary text-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted/60"
                      }`}
                    >
                      <span className="font-medium">{addon.label[lang]}</span>
                      <span className="font-bold text-primary">+{formatSar(addon.samplePriceSar, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </>
        )}

        <div className="space-y-2">
          <Label htmlFor="item-notes">
            {lang === "ar" ? "ملاحظات خاصة (اختياري)" : "Special notes (optional)"}
          </Label>
          <Textarea
            id="item-notes"
            maxLength={180}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === "ar" ? "مثال: بدون مخلل، تقطيع نصفين..." : "e.g. No pickles, cut in half..."}
          />
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label={lang === "ar" ? "تقليل الكمية" : "Decrease quantity"}
            >
              <Minus className="size-4" />
            </Button>
            <span className="min-w-8 text-center text-lg font-bold">{quantity}</span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label={lang === "ar" ? "زيادة الكمية" : "Increase quantity"}
            >
              <Plus className="size-4" />
            </Button>
          </div>

          <Button size="lg" onClick={handleAdd} className="gap-2">
            <ShoppingBag className="size-4" />
            {lang === "ar" ? "أضف للسلة" : "Add to Cart"} • {formatSar(lineTotal, lang)}
          </Button>
        </div>
      </div>
    </div>
  );
}