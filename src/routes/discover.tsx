import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { RefreshCw, RotateCcw, Sparkles, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatSar } from "@/data/catalogue";
import { TASTE_QUIZ_QUESTIONS } from "@/data/experiences";
import { useAppStore } from "@/lib/app-store";
import type { CatalogueProduct } from "@/lib/catalogue-service";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "اكتشف رغيفك | مستر رغيف — MR RGHIF" },
      { name: "description", content: "اختبار تفاعلي لاقتراح أصناف مستر رغيف المناسبة لذوقك." },
      { property: "og:title", content: "اكتشف رغيفك | مستر رغيف — MR RGHIF" },
      { property: "og:description", content: "اكتشف الأصناف المناسبة لذوقك من كتالوج مستر رغيف." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverQuizPage,
});

const TAG_KEYWORDS: Record<string, string[]> = {
  morning: ["breakfast", "فطور", "صباح", "بيض", "morning"],
  night: ["night", "ليل", "سهر", "all day", "طوال اليوم"],
  quick: ["quick", "سريع", "ساندويتش", "sandwich", "snack", "وجبة خفيفة"],
  classic: ["classic", "كلاسيك", "تقليدي", "original", "أصلي"],
  bold: ["bold", "جريء", "حار", "spicy", "smoky", "مدخن", "مدخّن"],
  light: ["light", "خفيف", "منعش", "fresh", "سلطة", "مشروب", "drink"],
  feast: ["feast", "وجبة كاملة", "بوكس", "صندوق", "box", "combo", "كومبو"],
};

function getProductSearchText(product: CatalogueProduct, categoryName: string): string {
  return [product.name_ar, product.name_en ?? "", product.description_ar ?? "", product.description_en ?? "", categoryName]
    .join(" ")
    .toLocaleLowerCase();
}

function getProductScore(product: CatalogueProduct, categoryName: string, selectedTags: string[]): number {
  const searchableText = getProductSearchText(product, categoryName);
  return selectedTags.reduce((total, tag) => {
    const keywords = TAG_KEYWORDS[tag] ?? [];
    const matched = keywords.some((keyword) => searchableText.includes(keyword.toLocaleLowerCase()));
    return total + (matched ? 1 : 0);
  }, 0);
}

function DiscoverQuizPage() {
  const { lang, catalogue, catalogueLoading, catalogueError, refreshCatalogue, recordQuizResult } = useAppStore();
  const [step, setStep] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const isComplete = step >= TASTE_QUIZ_QUESTIONS.length;
  const currentQuestion = TASTE_QUIZ_QUESTIONS[step];

  const activeProducts = [...(catalogue?.products ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  const rankedProducts = catalogue
    ? [...activeProducts].sort((a, b) => {
        const categoryA = catalogue.categories.find((category) => category.id === a.category_id);
        const categoryB = catalogue.categories.find((category) => category.id === b.category_id);
        const scoreA = getProductScore(a, categoryA ? `${categoryA.name_ar} ${categoryA.name_en ?? ""}` : "", selectedTags);
        const scoreB = getProductScore(b, categoryB ? `${categoryB.name_ar} ${categoryB.name_en ?? ""}` : "", selectedTags);
        return scoreB - scoreA || a.sort_order - b.sort_order;
      })
    : [];

  const recommendations = rankedProducts.slice(0, 2);

  const handleChoose = (tag: string) => {
    if (isComplete) return;
    const nextTags = [...selectedTags, tag];
    const nextStep = step + 1;
    setSelectedTags(nextTags);
    setStep(nextStep);

    if (nextStep >= TASTE_QUIZ_QUESTIONS.length && catalogue) {
      const ranked = [...activeProducts].sort((a, b) => {
        const categoryA = catalogue.categories.find((category) => category.id === a.category_id);
        const categoryB = catalogue.categories.find((category) => category.id === b.category_id);
        const scoreA = getProductScore(a, categoryA ? `${categoryA.name_ar} ${categoryA.name_en ?? ""}` : "", nextTags);
        const scoreB = getProductScore(b, categoryB ? `${categoryB.name_ar} ${categoryB.name_en ?? ""}` : "", nextTags);
        return scoreB - scoreA || a.sort_order - b.sort_order;
      });
      const recommendedProduct = ranked[0];
      if (recommendedProduct) recordQuizResult(recommendedProduct.id);
    }
  };

  const handleReset = () => {
    setStep(0);
    setSelectedTags([]);
  };
  const progressValue =
    TASTE_QUIZ_QUESTIONS.length > 0
      ? Math.round((Math.min(step, TASTE_QUIZ_QUESTIONS.length) / TASTE_QUIZ_QUESTIONS.length) * 100)
      : 0;

  if (catalogueLoading && !catalogue) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="surface-card p-6 text-center text-sm text-muted-foreground">
          جارٍ تحميل الأصناف لإعداد اقتراحاتك...
        </div>
      </div>
    );
  }

  if (catalogueError && !catalogue) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
        <div className="surface-card space-y-3 p-6 text-center">
          <p className="text-sm text-destructive">{catalogueError}</p>
          <Button type="button" variant="outline" onClick={() => void refreshCatalogue()} disabled={catalogueLoading} className="gap-2">
            <RefreshCw className="size-4" />
            إعادة المحاولة
          </Button>
        </div>
      </div>
    );
  }

  if (!catalogue || activeProducts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
        <div className="surface-card space-y-3 p-6 text-center">
          <p className="text-sm text-muted-foreground">لا توجد أصناف نشطة حالياً لإعداد التوصيات.</p>
          <Button type="button" variant="outline" onClick={() => void refreshCatalogue()} disabled={catalogueLoading} className="gap-2">
            <RefreshCw className="size-4" />
            تحديث الأصناف
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-2">
        <Badge variant="outline" className="gap-1.5">
          <Sparkles className="size-3.5" />
          {lang === "ar" ? "اقتراحات من الأصناف المتاحة" : "Recommendations from available products"}
        </Badge>

        <h1 className="text-3xl font-extrabold text-foreground">
          {lang === "ar" ? "اكتشف رغيفك" : "Discover Your Loaf"}
        </h1>

        <p className="text-sm text-muted-foreground">
          {lang === "ar"
            ? "أجب عن ثلاثة أسئلة قصيرة لنقترح لك أصنافاً من كتالوج مستر رغيف."
            : "Answer three quick questions to explore products from the MR RGHIF catalogue."}
        </p>
      </div>

      <Progress value={progressValue} className="h-2.5" />

      {!isComplete && currentQuestion ? (
        <div className="surface-card space-y-5 p-6">
          <p className="text-xs font-semibold text-muted-foreground">
            {lang === "ar"
              ? `السؤال ${step + 1} من ${TASTE_QUIZ_QUESTIONS.length}`
              : `Question ${step + 1} of ${TASTE_QUIZ_QUESTIONS.length}`}
          </p>

          <h2 className="text-xl font-bold text-foreground">{currentQuestion.prompt[lang]}</h2>

          <div className="grid gap-3">
            {currentQuestion.options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleChoose(option.tag)}
                className="rounded-xl border border-border bg-background px-4 py-4 text-start text-base font-semibold text-foreground transition-all hover:border-primary hover:bg-secondary"
              >
                {option.label[lang]}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold">
              {lang === "ar" ? "هذه اقتراحاتنا لك" : "Here are our suggestions"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === "ar"
                ? "الاقتراحات مأخوذة من الأصناف النشطة وأسعارها الحالية في قاعدة البيانات."
                : "Suggestions use active products and their current database prices."}
            </p>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recommendations.map((item) => {
                const category = catalogue.categories.find((entry) => entry.id === item.category_id);
                return (
                  <div key={item.id} className="surface-card flex flex-col justify-between p-5">
                    <div>
                      {category ? (
                        <Badge variant="outline">
                          {lang === "ar" ? category.name_ar : category.name_en || category.name_ar}
                        </Badge>
                      ) : null}

                      <h2 className="mt-3 text-lg font-bold text-foreground">
                        {lang === "ar" ? item.name_ar : item.name_en || item.name_ar}
                      </h2>

                      {item.description_ar || item.description_en ? (
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          {lang === "ar" ? item.description_ar || item.description_en : item.description_en || item.description_ar}
                        </p>
                      ) : null}

                      <p className="mt-3 text-base font-extrabold text-primary">{formatSar(item.price, lang)}</p>
                    </div>

                    <Button asChild className="mt-4 gap-2">
                      <Link to="/item/$itemId" params={{ itemId: item.id }}>
                        <SlidersHorizontal className="size-4" />
                        {lang === "ar" ? "التفاصيل والطلب" : "Details & Order"}
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={handleReset} className="gap-2">
              <RotateCcw className="size-4" />
              {lang === "ar" ? "إعادة الاختبار" : "Retake Quiz"}
            </Button>
            <Button asChild variant="ghost">
              <Link to="/browse">{lang === "ar" ? "تصفح جميع الأصناف" : "Browse All Products"}</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
