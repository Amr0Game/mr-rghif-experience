import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bot,
  Car,
  Clock,
  Compass,
  MessageCircle,
  Sparkles,
  Trophy,
  UtensilsCrossed,
} from "lucide-react";
import heroImage from "@/assets/rghif-hero.jpg";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DemoNotice } from "@/components/DemoNotice";
import { PwaInstallCard } from "@/components/PwaInstallCard";
import { BRAND_INFO, SAMPLE_CATALOGUE, buildWhatsAppUrl, formatSar } from "@/data/catalogue";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مستر رغيف — MR RGHIF | تطبيق العملاء" },
      {
        name: "description",
        content:
          "تطبيق عملاء مستر رغيف: تصفح نماذج الأصناف، اكتشف رغيفك، العب سرّ رغيف، وتواصل معنا 24 ساعة مع خدمة السيارات.",
      },
      { property: "og:title", content: "مستر رغيف — MR RGHIF | تطبيق العملاء" },
      {
        property: "og:description",
        content:
          "تطبيق عملاء مستر رغيف: تصفح نماذج الأصناف، اكتشف رغيفك، العب سرّ رغيف، وتواصل معنا 24 ساعة مع خدمة السيارات.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { lang, profile } = useAppStore();
  const featuredSamples = SAMPLE_CATALOGUE.slice(0, 3);

  const quickActions = [
    {
      to: "/browse" as const,
      icon: UtensilsCrossed,
      title: lang === "ar" ? "تصفح الأصناف" : "Browse Items",
      sub: lang === "ar" ? "نماذج عرض وتخصيص" : "Sample cards & add-ons",
    },
    {
      to: "/discover" as const,
      icon: Compass,
      title: lang === "ar" ? "اكتشف رغيفك" : "Taste Quiz",
      sub: lang === "ar" ? "توصية حسب مزاجك" : "3-step mood match",
    },
    {
      to: "/riddle" as const,
      icon: Sparkles,
      title: lang === "ar" ? "سرّ رغيف" : "Daily Riddle",
      sub: lang === "ar" ? "لغز يومي ونقاط تجريبية" : "Daily game & demo pts",
    },
    {
      to: "/rewards" as const,
      icon: Trophy,
      title: lang === "ar" ? "النقاط والصدارة" : "Rewards & Ranks",
      sub: lang === "ar" ? `${profile.points} نقطة تجريبية` : `${profile.points} demo pts`,
    },
    {
      to: "/rafiq" as const,
      icon: Bot,
      title: lang === "ar" ? "رفيق المساعد" : "Rafiq Assistant",
      sub: lang === "ar" ? "محادثة تجريبية فورية" : "Scripted demo helper",
    },
  ];

  return (
    <div className="space-y-8 pb-8">
      <section className="relative overflow-hidden">
        <img
          src={heroImage}
          alt={lang === "ar" ? "ساندوتشات مستر رغيف المحمّصة" : "MR RGHIF toasted sandwiches"}
          className="h-[460px] w-full object-cover object-center sm:h-[520px]"
        />
        <div className="hero-scrim absolute inset-0" />
        <div className="absolute inset-0 flex items-end">
          <div className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6 sm:pb-12">
            <p className="inline-flex items-center gap-2 rounded-full bg-gold px-3.5 py-1 text-xs font-extrabold text-gold-foreground">
              <Clock className="size-3.5" />
              {lang === "ar"
                ? `${BRAND_INFO.hoursAr} • ${BRAND_INFO.driveThruAr}`
                : `${BRAND_INFO.hoursEn} • ${BRAND_INFO.driveThruEn}`}
            </p>
            <h1 className="mt-3 max-w-2xl text-4xl font-black leading-tight tracking-tight text-primary-foreground sm:text-6xl">
              {lang === "ar" ? "حياك الله في مستر رغيف" : "Welcome to MR RGHIF"}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
              {lang === "ar"
                ? "رغيفك الساخن جاهز ليل ونهار — مرّ علينا بخدمة السيارات أو استكشف تجربتك التفاعلية من جوالك."
                : "Warm toasted sandwiches day and night — cruise through our 24-hour Drive-Thru or explore the customer app."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90">
                <Link to="/browse">{lang === "ar" ? "تصفح النماذج الآن" : "Browse Sample Selection"}</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/discover">{lang === "ar" ? "اكتشف رغيفك" : "Take Taste Quiz"}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <section aria-labelledby="quick-actions-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 id="quick-actions-heading" className="text-xl font-extrabold text-foreground">
              {lang === "ar" ? "وصول سريع" : "Quick Actions"}
            </h2>
            <a
              href={buildWhatsAppUrl(lang === "ar" ? "مرحباً مستر رغيف، لدي استفسار." : "Hi MR RGHIF, I have a question.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              <MessageCircle className="size-4" />
              {lang === "ar" ? `واتساب ${BRAND_INFO.whatsappLocal}` : `WhatsApp ${BRAND_INFO.whatsappLocal}`}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="surface-card group flex flex-col justify-between p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" />
                  </div>
                  <div className="mt-3">
                    <p className="font-bold text-foreground">{action.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{action.sub}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-foreground">
                {lang === "ar" ? "معاينة سريعة للنماذج" : "Featured Sample Previews"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {lang === "ar"
                  ? "نماذج تجريبية للعرض فقط قبل ربط أصناف مستر رغيف الرسمية."
                  : "Clearly labeled sample placeholders until official MR RGHIF items are connected."}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/browse">{lang === "ar" ? "عرض الكل" : "View All"}</Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {featuredSamples.map((item) => (
              <Link
                key={item.id}
                to="/item/$itemId"
                params={{ itemId: item.id }}
                className="surface-card flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="demo-pill">
                      {item.tag[lang]}
                    </Badge>
                    <span className="font-extrabold text-primary">{formatSar(item.samplePriceSar, lang)}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-foreground">{item.name[lang]}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.description[lang]}
                  </p>
                </div>
                <span className="mt-4 text-xs font-bold text-primary">
                  {lang === "ar" ? "تخصيص النموذج ←" : "Customize sample →"}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-emerald-deep p-6 text-emerald-deep-foreground">
            <div className="flex items-center gap-2 text-gold">
              <Car className="size-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                {lang === "ar" ? "تجربة مستر رغيف" : "MR RGHIF Experience"}
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold">
              {lang === "ar" ? "مفتوح 24 ساعة مع خدمة السيارات" : "Open 24 Hours with Drive-Thru"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed opacity-90">
              {lang === "ar"
                ? "سواءً في فطور الصباح أو سهرة آخر الليل، مستر رغيف يخدمك بسرعة وسهولة. تواصل معنا مباشرة عبر واتساب 0539929495."
                : "From early mornings to late-night cravings, MR RGHIF serves you around the clock. Reach us anytime on WhatsApp 0539929495."}
            </p>
            <Button asChild variant="secondary" size="sm" className="mt-4 gap-2">
              <a
                href={buildWhatsAppUrl(lang === "ar" ? "مرحباً مستر رغيف!" : "Hello MR RGHIF!")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" />
                {BRAND_INFO.whatsappLocal}
              </a>
            </Button>
          </div>

          <DemoNotice
            className="h-full items-center p-6"
            title={lang === "ar" ? "نسخة أولية تفاعلية (MVP Demo)" : "Interactive Customer MVP (Demo Mode)"}
            body={
              lang === "ar"
                ? "الأصناف، الأسعار، النقاط، التحديات، لوحة الصدارة، ومحادثة رفيق تعمل حالياً ببيانات تجريبية محلية. لا يتم إرسال طلبات فعلية أو معالجة دفع إلكتروني حتى يتم ربط الأنظمة الخلفية."
                : "Catalogue items, SAR prices, points, challenges, leaderboard, and Rafiq chat currently run in local demo mode. No real orders or payments are processed until production integrations are connected."
            }
          />
        </section>

        <PwaInstallCard />
      </div>
    </div>
  );
}
