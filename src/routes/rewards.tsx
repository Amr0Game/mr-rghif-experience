import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "المكافآت | مستر رغيف" },
      { name: "description", content: "برنامج مكافآت مستر رغيف سيُطلق قريباً." },
      { property: "og:title", content: "المكافآت | مستر رغيف" },
      { property: "og:description", content: "برنامج مكافآت مستر رغيف سيُطلق قريباً." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: RewardsPage,
});

function RewardsPage() {
  const { lang } = useAppStore();
  const isArabic = lang === "ar";

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-3 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Trophy className="size-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">
          {isArabic ? "المكافآت والتحديات" : "Rewards & Challenges"}
        </h1>
        <p className="text-muted-foreground">
          {isArabic ? "تجربة المكافآت الخاصة بمستر رغيف." : "The MR RGHIF rewards experience."}
        </p>
      </header>

      <section className="surface-card space-y-5 rounded-2xl p-6 text-center" aria-live="polite">
        <Sparkles className="mx-auto size-8 text-primary" />
        <h2 className="text-xl font-bold text-foreground">
          {isArabic ? "قريباً بإذن الله" : "Coming Soon"}
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          {isArabic
            ? "نعمل على إطلاق برنامج مكافآت متكامل يتيح لك الاستمتاع بتجربة مستر رغيف والاستفادة من مزايا حقيقية. سيتم تفعيل النقاط والتحديات بعد اكتمال النظام."
            : "We're preparing a complete rewards program with real benefits. Points and challenges will be activated once the system is ready."}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border p-4">
            <Award className="mx-auto mb-2 size-6 text-primary" />
            <p className="font-semibold">{isArabic ? "نقاط الولاء" : "Loyalty Points"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isArabic ? "سيتم تفعيلها لاحقاً" : "Available in a future release"}
            </p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <Trophy className="mx-auto mb-2 size-6 text-primary" />
            <p className="font-semibold">{isArabic ? "التحديات والمكافآت" : "Challenges & Rewards"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isArabic ? "سيتم تفعيلها لاحقاً" : "Available in a future release"}
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {isArabic
            ? "لا يتم تسجيل نقاط أو منح مكافآت من هذه الصفحة حالياً."
            : "No points or rewards are recorded on this page currently."}
        </p>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild variant="outline">
          <Link to="/discover">{isArabic ? "اكتشف رغيفك" : "Discover Rghif"}</Link>
        </Button>
        <Button asChild>
          <Link to="/">{isArabic ? "الرئيسية" : "Home"}</Link>
        </Button>
      </div>
    </main>
  );
}
