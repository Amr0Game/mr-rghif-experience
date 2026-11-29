import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/riddle")({
  head: () => ({
    meta: [
      { title: "سرّ رغيف | مستر رغيف" },
      { name: "description", content: "لعبة سرّ رغيف ستتوفر قريباً." },
      { property: "og:title", content: "سرّ رغيف | مستر رغيف" },
      { property: "og:description", content: "لعبة سرّ رغيف ستتوفر قريباً." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: RiddlePage,
});

function RiddlePage() {
  const { lang } = useAppStore();
  const isArabic = lang === "ar";

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-3 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary">
          <HelpCircle className="size-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">
          {isArabic ? "سرّ رغيف" : "Sirr Rghif"}
        </h1>
        <p className="text-muted-foreground">
          {isArabic ? "لعبة الألغاز الخاصة بمستر رغيف." : "The MR RGHIF riddle game."}
        </p>
      </header>

      <section className="surface-card space-y-5 rounded-2xl p-6 text-center" aria-live="polite">
        <Sparkles className="mx-auto size-8 text-primary" />
        <h2 className="text-xl font-bold text-foreground">
          {isArabic ? "سرّ رغيف قادم قريباً" : "Coming Soon"}
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          {isArabic
            ? "استعد للألغاز والتحديات الممتعة! نعمل على تجهيز تجربة تفاعلية ممتعة وآمنة. سيتم إطلاق اللعبة بعد اكتمال نظام التحديات والمكافآت."
            : "Get ready for fun riddles and challenges! We're preparing a fun and safe interactive experience. The game will launch once the rewards system is ready."}
        </p>

        <div className="rounded-xl border border-border p-4">
          <HelpCircle className="mx-auto mb-2 size-6 text-primary" />
          <p className="font-semibold">{isArabic ? "اللعبة غير مفعّلة حالياً" : "Game Not Yet Active"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {isArabic
              ? "لا توجد أسئلة أو إجابات أو نقاط مسجلة في هذه النسخة."
              : "No questions, answers, or points are recorded in this release."}
          </p>
        </div>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild variant="outline">
          <Link to="/rewards">{isArabic ? "المكافآت" : "Rewards"}</Link>
        </Button>
        <Button asChild>
          <Link to="/">{isArabic ? "الرئيسية" : "Home"}</Link>
        </Button>
      </div>
    </main>
  );
}
