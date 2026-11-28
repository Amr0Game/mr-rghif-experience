import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, CheckCircle2, Crown, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DemoNotice } from "@/components/DemoNotice";
import { DEMO_CHALLENGES, DEMO_LEADERBOARD } from "@/data/experiences";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "المكافآت والتحديات (تجريبي) | مستر رغيف" },
      { name: "description", content: "معاينة ملف النقاط والتحديات ولوحة الصدارة التجريبية في مستر رغيف." },
      { property: "og:title", content: "المكافآت والتحديات (تجريبي) | مستر رغيف" },
      { property: "og:description", content: "معاينة ملف النقاط والتحديات ولوحة الصدارة التجريبية في مستر رغيف." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RewardsPage,
});

function RewardsPage() {
  const { lang, profile, claimDemoChallenge } = useAppStore();
  const nextTierTarget = 250;
  const tierProgress = Math.min(100, Math.round((profile.points / nextTierTarget) * 100));

  const handleClaimDemo = (id: string, pts: number) => {
    const claimed = claimDemoChallenge(id, pts);
    if (claimed) {
      toast.success(
        lang === "ar"
          ? `تمت إضافة +${pts} نقطة تجريبية إلى رصيدك المحلي`
          : `Added +${pts} demo points to your local preview balance`,
      );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-2">
        <Badge variant="outline" className="demo-pill gap-1.5">
          <Trophy className="size-3.5" />
          {lang === "ar" ? "بيانات تجريبية للعرض فقط (Demo)" : "Demo Preview Data Only"}
        </Badge>
        <h1 className="text-3xl font-extrabold text-foreground">
          {lang === "ar" ? "النقاط والتحديات ولوحة الصدارة" : "Rewards, Challenges & Leaderboard"}
        </h1>
      </div>

      <DemoNotice
        title={lang === "ar" ? "برنامج الولاء غير مفعّل بعد — أرقام تجريبية فقط" : "Loyalty Backend Not Connected — Demo Numbers Only"}
        body={
          lang === "ar"
            ? "جميع النقاط والتحديات وأسماء لوحة الصدارة أدناه هي بيانات محاكاة محلية ولا تمثل حساب عميل أو جوائز فعلية حتى يقوم مالك مستر رغيف بربط قاعدة البيانات وبرنامج الولاء."
            : "All points, challenges, and leaderboard entries below are local demo placeholders and do not represent real accounts or redeemable rewards until configured by the owner."
        }
      />

      <section className="rounded-2xl bg-emerald-deep p-6 text-emerald-deep-foreground shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
              {lang === "ar" ? "رصيدك التجريبي المحلي" : "Your Local Demo Balance"}
            </p>
            <p className="mt-1 text-4xl font-extrabold">
              {profile.points} <span className="text-base font-medium opacity-85">{lang === "ar" ? "نقطة تجريبية" : "Demo Pts"}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link to="/riddle">{lang === "ar" ? "العب «سرّ رغيف»" : "Play Daily Riddle"}</Link>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link to="/discover">{lang === "ar" ? "اختبار «اكتشف رغيفك»" : "Taste Quiz"}</Link>
            </Button>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex justify-between text-xs opacity-90">
            <span>{lang === "ar" ? "المستوى التجريبي: ضيف مستر رغيف" : "Demo Tier: MR RGHIF Guest"}</span>
            <span>{profile.points} / {nextTierTarget}</span>
          </div>
          <Progress value={tierProgress} className="h-2 bg-primary-foreground/20" />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Sparkles className="size-5 text-gold" />
              {lang === "ar" ? "تحديات تجريبية" : "Demo Challenges"}
            </h2>
            <Badge variant="outline" className="demo-pill">Demo</Badge>
          </div>

          <div className="space-y-3">
            {DEMO_CHALLENGES.map((ch) => {
              const done = profile.completedChallengeIds.includes(ch.id);
              return (
                <div key={ch.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5">
                  <div>
                    <p className="font-semibold text-foreground">{ch.title[lang]}</p>
                    <p className="text-xs text-muted-foreground">{ch.description[lang]}</p>
                  </div>
                  {done ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary">
                      <CheckCircle2 className="size-4" />
                      {lang === "ar" ? "مكتمل" : "Done"}
                    </span>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => handleClaimDemo(ch.id, ch.demoPoints)}>
                      +{ch.demoPoints}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Crown className="size-5 text-gold" />
              {lang === "ar" ? "لوحة الصدارة (تجريبية)" : "Leaderboard (Demo Mock)"}
            </h2>
            <Badge variant="outline" className="demo-pill">Mock</Badge>
          </div>

          <div className="space-y-2.5">
            {DEMO_LEADERBOARD.map((row) => (
              <div
                key={row.rank}
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-sm font-extrabold text-primary">
                    #{row.rank}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {lang === "ar" ? row.aliasAr : row.aliasEn}
                    </p>
                    <p className="text-xs text-muted-foreground">{row.badge[lang]}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-sm font-extrabold text-primary">
                  <Award className="size-4 text-gold" />
                  {row.demoPoints}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}