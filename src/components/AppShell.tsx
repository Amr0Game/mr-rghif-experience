import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  Bot,
  Compass,
  Globe,
  Home,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Trophy,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND_INFO, buildWhatsAppUrl } from "@/data/catalogue";
import { useAppStore } from "@/lib/app-store";

const DESKTOP_NAV = [
  { to: "/" as const, ar: "الرئيسية", en: "Home", icon: Home },
  { to: "/browse" as const, ar: "تصفح الأصناف", en: "Browse", icon: UtensilsCrossed },
  { to: "/discover" as const, ar: "اكتشف رغيفك", en: "Taste Quiz", icon: Compass },
  { to: "/riddle" as const, ar: "سرّ رغيف", en: "Riddle", icon: Sparkles },
  { to: "/rewards" as const, ar: "النقاط", en: "Rewards", icon: Trophy },
  { to: "/rafiq" as const, ar: "رفيق", en: "Rafiq", icon: Bot },
];

const MOBILE_NAV = [
  { to: "/" as const, ar: "الرئيسية", en: "Home", icon: Home },
  { to: "/browse" as const, ar: "تصفح", en: "Browse", icon: UtensilsCrossed },
  { to: "/discover" as const, ar: "رغيفك", en: "Quiz", icon: Compass },
  { to: "/riddle" as const, ar: "سرّ رغيف", en: "Riddle", icon: Sparkles },
  { to: "/rafiq" as const, ar: "رفيق", en: "Rafiq", icon: Bot },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { lang, toggleLang, itemCount } = useAppStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/icon-192.png"
              alt={BRAND_INFO.nameAr}
              className="size-9 rounded-xl border border-border object-cover"
            />
            <div className="leading-tight">
              <p className="font-display text-base font-extrabold text-primary">
                {lang === "ar" ? BRAND_INFO.nameAr : BRAND_INFO.nameEn}
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                {lang === "ar" ? "24 ساعة • خدمة السيارات" : "24/7 • Drive-Thru"}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label={lang === "ar" ? "التنقل الرئيسي" : "Main navigation"}>
            {DESKTOP_NAV.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {lang === "ar" ? item.ar : item.en}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleLang}
              className="gap-1.5 rounded-full px-3 text-xs font-bold"
              aria-label={lang === "ar" ? "Switch to English" : "التبديل للعربية"}
            >
              <Globe className="size-3.5" />
              {lang === "ar" ? "EN" : "عربي"}
            </Button>

            <Button asChild size="sm" variant={pathname === "/cart" ? "default" : "secondary"} className="relative gap-1.5 rounded-full">
              <Link to="/cart" aria-label={lang === "ar" ? "السلة" : "Cart"}>
                <ShoppingBag className="size-4" />
                <span className="hidden sm:inline">{lang === "ar" ? "السلة" : "Cart"}</span>
                {itemCount > 0 && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-gold text-[11px] font-extrabold text-gold-foreground">
                    {itemCount}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24 md:pb-10">{children}</main>

      <footer className="hidden border-t border-border bg-card/70 py-6 md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-sm text-muted-foreground">
          <div>
            <span className="font-bold text-foreground">
              {BRAND_INFO.nameAr} — {BRAND_INFO.nameEn}
            </span>
            {" • "}
            {lang === "ar" ? `${BRAND_INFO.hoursAr} • ${BRAND_INFO.driveThruAr}` : `${BRAND_INFO.hoursEn} • ${BRAND_INFO.driveThruEn}`}
          </div>
          <a
            href={buildWhatsAppUrl(lang === "ar" ? "مرحباً مستر رغيف!" : "Hello MR RGHIF!")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
          >
            <MessageCircle className="size-4" />
            {lang === "ar" ? `واتساب: ${BRAND_INFO.whatsappLocal}` : `WhatsApp: ${BRAND_INFO.whatsappLocal}`}
          </a>
        </div>
      </footer>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
        aria-label={lang === "ar" ? "التنقل السفلي" : "Mobile navigation"}
      >
        <div className="grid grid-cols-5 px-1 py-1.5">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                  active ? "bg-secondary text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span>{lang === "ar" ? item.ar : item.en}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}