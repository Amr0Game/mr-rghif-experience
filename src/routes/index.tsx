import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Car,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PwaInstallCard } from "@/components/PwaInstallCard";
import { BRAND_INFO, SAMPLE_CATALOGUE, buildWhatsAppUrl, formatSar } from "@/data/catalogue";
import { useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { lang } = useAppStore();
  const [rating, setRating] = useState(0);
  const featured = SAMPLE_CATALOGUE.slice(0, 4);
  const stars = Array.from({ length: 5 }, (_, idx) => idx + 1);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="surface-card relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-gold/10 p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-primary text-primary-foreground">مفتوح 24 ساعة 🌙☀️</Badge>
            <Badge variant="outline" className="border-gold/50 text-foreground">
              خدمة السيارات Drive-Thru 🚗
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
            مستر رغيف — طعم الساندوتش الطازج على أصوله 🥪🔥
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            نحضّر لك وجبتك طازجة وساخنة لحظة بلحظة في الدمام — حي الفيصلية (محطة إينوك). اطلب الآن واستلم من السيارة أو الفرع بكل سرعة.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg" className="gap-2 font-bold">
              <Link to="/browse">
                <UtensilsCrossed className="size-4" />
                تصفح المنيو واطلب
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2 font-bold">
              <Link to="/cart">
                <ShoppingBag className="size-4" />
                السلة ومتابعة الطلب
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <a
          href="https://google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="surface-card flex items-start justify-between gap-3 p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-extrabold">موقع الفرع</p>
              <p className="text-xs text-muted-foreground">الدمام — حي الفيصلية (محطة إينوك)</p>
            </div>
          </div>
          <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
        </a>

        <div className="surface-card flex items-start gap-3 p-4">
          <Clock className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-extrabold">ساعات العمل</p>
            <p className="text-xs text-muted-foreground">نخدمكم على مدار 24 ساعة طوال الأسبوع</p>
          </div>
        </div>

        <div className="surface-card flex items-start gap-3 p-4">
          <Car className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-extrabold">الاستلام السريع</p>
            <p className="text-xs text-muted-foreground">خدمة سيارات (Drive-Thru) واستلام من الفرع</p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <Sparkles className="size-5 text-gold" />
            اختيارات مميزة من المنيو
          </h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/browse">عرض الكل</Link>
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item) => (
            <Link
              key={item.id}
              to="/item/$itemId"
              params={{ itemId: item.id }}
              className="surface-card flex flex-col justify-between p-4 transition-all hover:border-primary/40"
            >
              <div className="space-y-1">
                <p className="font-extrabold text-foreground">{item.name[lang]}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">{item.description[lang]}</p>
              </div>
              <div className="mt-4 flex items-center justify-between pt-2">
                <span className="font-extrabold text-primary">{formatSar(item.basePriceSar, lang)}</span>
                <span className="rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                  اطلب الآن
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="surface-card flex flex-col items-center justify-between gap-4 p-5 text-center sm:flex-row sm:text-right">
        <div className="space-y-1">
          <h3 className="text-base font-extrabold">كيف كانت تجربتك مع مستر رغيف؟ 🌟</h3>
          <p className="text-xs text-muted-foreground">
            {rating > 0
              ? "شكراً لتقييمك الجميل! رأيك يسعدنا ويدفعنا للأفضل دائماً 💚"
              : "شاركنا تقييمك السريع بلمسة واحدة"}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {stars.map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star className={`size-6 ${star <= rating ? "fill-gold text-gold" : "text-muted-foreground/40"}`} />
            </button>
          ))}
        </div>
      </section>

      <PwaInstallCard />

      <div className="text-center">
        <Button asChild variant="outline" size="sm" className="gap-2">
          <a href={buildWhatsAppUrl("مرحباً مستر رغيف 👋")} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="size-4" />
            تواصل معنا مباشرة عبر واتساب {BRAND_INFO.whatsappLocal}
          </a>
        </Button>
      </div>
    </div>
  );
}
