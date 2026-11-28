import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { RotateCcw, Sparkles, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DemoNotice } from "@/components/DemoNotice";
import { SAMPLE_CATALOGUE, formatSar } from "@/data/catalogue";
import { TASTE_QUIZ_QUESTIONS } from "@/data/experiences";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "اكتشف رغيفك | مستر رغيف — MR RGHIF" },
      { name: "description", content: "اختبار تفاعلي سريع لاقتراح نموذج رغيف يناسب مزاجك الآن." },
      { property: "og:title", content: "اكتشف رغيفك | مستر رغيف — MR RGHIF" },
      { property: "og:description", content: "اختبار تفاعلي سريع لاقتراح نموذج رغيف يناسب مزاجك الآن." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverQuizPage,
});

function DiscoverQuizPage() {
  const { lang, recordQuizResult, claimDemoChallenge } = useAppStore();
  const [step, setStep] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const isComplete = step >= TASTE_QUIZ_QUESTIONS.length;
  const currentQuestion = TASTE_QUIZ_QUESTIONS[step];

  const handleChoose = (tag: string) => {
    const nextTags = [...selectedTags, tag];
    setSelectedTags(nextTags);
    const nextStep = step + 1;
    setStep(nextStep);

    if (nextStep >= TASTE_QUIZ_QUESTIONS.length) {
      const ranked = [...SAMPLE_CATALOGUE].sort((a, b) => {
        const scoreA = a.vibeTags.filter((t) => nextTags.includes(t)).length;
        const scoreB = b.vibeTags.filter((t) => nextTags.includes(t)).length;
        return scoreB - scoreA;
      });
      if (ranked[0]) {
        recordQuizResult(ranked[0].id);
      }
      claimDemoChallenge("ch-quiz", 20);
    }
  };

  const recommendations = [...SAMPLE_CATALOGUE]
    .sort((a, b) => {
      const scoreA = a.vibeTags.filter((t) => selectedTags.includes(t)).length;
      const scoreB = b.vibeTags.filter((t) => selectedTags.includes(t)).length;
      return scoreB - scoreA;
    })
    .slice(0, 2);

  const handleReset = () => {
    setStep(0);
    setSelectedTags([]);
  };

  const progressValue = Math.round((Math.min(step, TASTE_QUIZ_QUESTIONS.length) / TASTE_QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-2">
        <Badge variant="outline" className="demo-pill gap-1.5">
          <Sparkles className="size-3.5" />
          {lang === "ar" ? "تجربة تفاعلية • توصيات نماذج تجريبية" : "Interactive Quiz • Sample Recommendations"}
        </Badge>
        <h1 className="text-3xl font-extrabold text-foreground">
          {lang === "ar" ? "اكتشف رغيفك" : "Discover Your Loaf"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {lang === "ar"
            ? "أجب عن 3 أسئلة سريعة لنقترح لك أقرب نموذج تجريبي لمزاجك الآن."
            : "Answer 3 quick questions to get matched with sample items for your mood."}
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
            {currentQuestion.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChoose(opt.tag)}
                className="rounded-xl border border-border bg-background px-4 py-4 text-start text-base font-semibold text-foreground transition-all hover:border-primary hover:bg-secondary"
              >
                {opt.label[lang]}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <DemoNotice
            title={lang === "ar" ? "نتيجة تجريبية (+20 نقطة تجريبية)" : "Sample Match (+20 Demo Points)"}
            body={
              lang === "ar"
                ? "التوصيات التالية مبنية على نماذج العرض التجريبية، وستُربط تلقائياً بالأصناف الرسمية فور تفعيلها."
                : "These picks use sample placeholders and will map to official MR RGHIF items once configured."
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {recommendations.map((item) => (
              <div key={item.id} className="surface-card flex flex-col justify-between p-5">
                <div>
                  <Badge variant="outline" className="demo-pill">
                    {item.tag[lang]}
                  </Badge>
                  <h2 className="mt-3 text-lg font-bold text-foreground">{item.name[lang]}</h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">{item.description[lang]}</p>
                  <p className="mt-3 text-base font-extrabold text-primary">
                    {formatSar(item.samplePriceSar, lang)}
                  </p>
                </div>
                <Button asChild className="mt-4 gap-2">
                  <Link to="/item/$itemId" params={{ itemId: item.id }}>
                    <SlidersHorizontal className="size-4" />
                    {lang === "ar" ? "تخصيص هذا النموذج" : "Customize Sample"}
                  </Link>
                </Button>
              </div>
            ))}
          </div>

          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="size-4" />
            {lang === "ar" ? "إعادة الاختبار" : "Retake Quiz"}
          </Button>
        </div>
      )}
    </div>
  );
}