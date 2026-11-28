import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Flame, HelpCircle, Sparkles, Trophy, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DemoNotice } from "@/components/DemoNotice";
import { DAILY_RIDDLES } from "@/data/experiences";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/riddle")({
  head: () => ({
    meta: [
      { title: "سرّ رغيف — لغز اليوم | مستر رغيف" },
      { name: "description", content: "لعبة الألغاز اليومية التجريبية من مستر رغيف مع نقاط وتقدم محلي." },
      { property: "og:title", content: "سرّ رغيف — لغز اليوم | مستر رغيف" },
      { property: "og:description", content: "لعبة الألغاز اليومية التجريبية من مستر رغيف مع نقاط وتقدم محلي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RiddleGamePage,
});

function RiddleGamePage() {
  const { lang, profile, recordRiddleSolved, claimDemoChallenge } = useAppStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const riddle = DAILY_RIDDLES[activeIdx] ?? DAILY_RIDDLES[0];
  if (!riddle) return null;

  const alreadySolved = profile.solvedRiddleIds.includes(riddle.id);
  const isCorrect = selectedOption === riddle.correctOptionId;

  const handleAnswer = (optionId: string) => {
    setSelectedOption(optionId);
    if (optionId === riddle.correctOptionId) {
      const newlyAwarded = recordRiddleSolved(riddle.id, riddle.demoPoints);
      claimDemoChallenge("ch-riddle", 25);
      if (newlyAwarded) {
        toast.success(
          lang === "ar"
            ? `أحسنت! +${riddle.demoPoints} نقطة تجريبية (محلية فقط)`
            : `Well done! +${riddle.demoPoints} demo points (local only)`,
        );
      }
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="outline" className="demo-pill gap-1.5">
            <Sparkles className="size-3.5" />
            {lang === "ar" ? "لعبة يومية تجريبية" : "Daily Demo Mini-Game"}
          </Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-foreground">
            {lang === "ar" ? "سرّ رغيف" : "Sirr Rghif — Daily Riddle"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="surface-card flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-primary">
            <Flame className="size-4 text-gold" />
            {profile.streak} {lang === "ar" ? "سلسلة" : "Streak"}
          </div>
          <div className="surface-card flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-primary">
            <Trophy className="size-4 text-gold" />
            {profile.points} {lang === "ar" ? "نقطة تجريبية" : "Demo Pts"}
          </div>
        </div>
      </div>

      <DemoNotice
        title={lang === "ar" ? "نقاط ومكافآت تجريبية محلية فقط" : "Local Demo Points & Progress Only"}
        body={
          lang === "ar"
            ? "تُحفظ نقاط «سرّ رغيف» على جهازك فقط للعرض ولا تمثل رصيد ولاء فعلي أو وعداً بمكافأة حتى يتم تفعيل برنامج الولاء من مالك مستر رغيف."
            : "Sirr Rghif points are stored locally on your device for demo purposes and are not redeemable loyalty rewards until configured by the owner."
        }
      />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {DAILY_RIDDLES.map((item, idx) => {
          const solved = profile.solvedRiddleIds.includes(item.id);
          return (
            <Button
              key={item.id}
              size="sm"
              variant={idx === activeIdx ? "default" : "secondary"}
              onClick={() => {
                setActiveIdx(idx);
                setSelectedOption(null);
                setShowHint(false);
              }}
              className="shrink-0 gap-1.5 rounded-full"
            >
              {solved && <CheckCircle2 className="size-3.5" />}
              {lang === "ar" ? `لغز #${idx + 1}` : `Riddle #${idx + 1}`}
            </Button>
          );
        })}
      </div>

      <div className="surface-card space-y-5 p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-foreground">{riddle.title[lang]}</h2>
          <Badge variant="secondary">+{riddle.demoPoints} {lang === "ar" ? "نقطة تجريبية" : "Demo pts"}</Badge>
        </div>

        <p className="rounded-xl bg-secondary/60 p-4 text-base leading-relaxed text-foreground">
          {riddle.clue[lang]}
        </p>

        <div className="grid gap-2.5">
          {riddle.options.map((opt) => {
            const chosen = selectedOption === opt.id;
            const correctChoice = opt.id === riddle.correctOptionId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAnswer(opt.id)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-start text-sm font-semibold transition-colors ${
                  chosen && correctChoice
                    ? "border-primary bg-primary text-primary-foreground"
                    : chosen && !correctChoice
                      ? "border-destructive bg-destructive/10 text-destructive"
                      : "border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                <span>{opt.label[lang]}</span>
                {chosen && correctChoice && <CheckCircle2 className="size-4 shrink-0" />}
                {chosen && !correctChoice && <XCircle className="size-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowHint((h) => !h)} className="gap-1.5">
            <HelpCircle className="size-4" />
            {showHint
              ? lang === "ar"
                ? "إخفاء التلميح"
                : "Hide Hint"
              : lang === "ar"
                ? "أظهر تلميحاً"
                : "Show Hint"}
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/rewards">{lang === "ar" ? "عرض ملف النقاط التجريبي" : "View Demo Rewards Profile"}</Link>
          </Button>
        </div>

        {showHint && (
          <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">{riddle.hint[lang]}</p>
        )}

        {(isCorrect || alreadySolved) && (
          <div className="rounded-xl border border-primary/30 bg-secondary/70 p-4 text-sm text-foreground">
            <p className="font-bold text-primary">
              {lang === "ar" ? "تم حل اللغز بنجاح!" : "Riddle Solved!"}
            </p>
            <p className="mt-1 text-muted-foreground">{riddle.explanation[lang]}</p>
          </div>
        )}
      </div>
    </div>
  );
}