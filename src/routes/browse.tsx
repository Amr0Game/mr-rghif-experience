import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, SlidersHorizontal, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DemoNotice } from "@/components/DemoNotice";
import {
  CATEGORIES,
  SAMPLE_CATALOGUE,
  formatSar,
  type CategoryId,
  type SampleItem,
} from "@/data/catalogue";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/browse")({
  head: () => ({
    meta: [
      { title: "تصفح الأصناف | مستر رغيف — MR RGHIF" },
      {
        name: "description",
        content: "تصفح نماذج أصناف مستر رغيف التجريبية وخصّص رغيفك قبل الطلب.",
      },
      { property: "og:title", content: "تصفح الأصناف | مستر رغيف — MR RGHIF" },
      {
        property: "og:description",
        content: "تصفح نماذج أصناف مستر رغيف التجريبية وخصّص رغيفك قبل الطلب.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrowsePage,
});

function BrowsePage() {
  const { lang, addToCart } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">("all");

  const visibleItems =
    selectedCategory === "all"
      ? SAMPLE_CATALOGUE
      : SAMPLE_CATALOGUE.filter((item) => item.category === selectedCategory);

  const handleQuickAdd = (item: SampleItem) => {
    addToCart({
      itemId: item.id,
      quantity: 1,
      addonIds: [],
      notes: "",
    });
    toast.success(
      lang === "ar"
        ? `تمت إضافة «${item.name.ar}» إلى السلة التجريبية`
        : `Added "${item.name.en}" to demo cart`,
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            {lang === "ar" ? "تصفح الأصناف" : "Browse Selection"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {lang === "ar"
              ? "اختر تصنيفاً أو افتح أي نموذج لتجربة التخصيص وإضافته للسلة."
              : "Filter by category or open any sample card to customize and add to cart."}
          </p>
        </div>
        <Button asChild variant="outline" className="w-fit gap-2">
          <Link to="/discover">
            <Sparkles className="size-4 text-gold" />
            {lang === "ar" ? "محتار؟ جرّب «اكتشف رغيفك»" : "Not sure? Try Taste Quiz"}
          </Link>
        </Button>
      </div>

      <DemoNotice
        title={lang === "ar" ? "نماذج تجريبية للعرض فقط (ليست الأصناف الرسمية)" : "Sample Placeholders Only (Not Official Items)"}
        body={
          lang === "ar"
            ? "الأصناف والأوصاف والأسعار بالريال السعودي المعروضة أدناه هي نماذج مبدئية لاختبار تجربة التطبيق، ولا تمثّل الأصناف الرسمية أو السعرات الحرارية أو العروض الفعلية حتى يتم ربط بيانات مستر رغيف."
            : "All items, descriptions, and SAR prices shown below are sample placeholders to demonstrate the customer experience. Official MR RGHIF items, pricing, and nutrition info will be connected by the owner."
        }
      />

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={lang === "ar" ? "تصنيفات الأصناف" : "Categories"}>
        <Button
          variant={selectedCategory === "all" ? "default" : "secondary"}
          size="sm"
          onClick={() => setSelectedCategory("all")}
          className="shrink-0 rounded-full"
        >
          {lang === "ar" ? "الكل" : "All"} ({SAMPLE_CATALOGUE.length})
        </Button>
        {CATEGORIES.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? "default" : "secondary"}
            size="sm"
            onClick={() => setSelectedCategory(cat.id)}
            className="shrink-0 rounded-full"
          >
            {cat.label[lang]}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => (
          <article key={item.id} className="surface-card flex flex-col justify-between p-5 transition-transform duration-200 hover:-translate-y-0.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="demo-pill font-medium">
                  {item.tag[lang]}
                </Badge>
                <span className="text-base font-extrabold text-primary">
                  {formatSar(item.samplePriceSar, lang)}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-foreground">{item.name[lang]}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.description[lang]}
              </p>
            </div>

            <div className="mt-5 flex items-center gap-2 pt-3 border-t border-border">
              <Button asChild variant="outline" size="sm" className="flex-1 gap-1.5">
                <Link to="/item/$itemId" params={{ itemId: item.id }}>
                  <SlidersHorizontal className="size-3.5" />
                  {item.customizable
                    ? lang === "ar"
                      ? "تخصيص"
                      : "Customize"
                    : lang === "ar"
                      ? "التفاصيل"
                      : "Details"}
                </Link>
              </Button>
              <Button size="sm" onClick={() => handleQuickAdd(item)} className="gap-1.5">
                <Plus className="size-4" />
                {lang === "ar" ? "أضف" : "Add"}
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}