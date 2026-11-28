import { useEffect, useState } from "react";
import { Download, Share, Smartphone, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/app-store";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallCard() {
  const { lang } = useAppStore();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsInstalled(standalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      setShowIosGuide((prev) => !prev);
      return;
    }
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {isInstalled ? <CheckCircle2 className="size-5" /> : <Smartphone className="size-5" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {lang === "ar" ? "ثبّت تطبيق مستر رغيف على جوالك" : "Install MR RGHIF on Your Phone"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isInstalled
                ? lang === "ar"
                  ? "التطبيق مثبّت بالفعل على جهازك."
                  : "The app is already installed on your device."
                : lang === "ar"
                  ? "وصول أسرع بلمسة واحدة من الشاشة الرئيسية على أندرويد وآيفون. وضع التصفح بدون إنترنت يتفعّل بعد نشر التطبيق."
                  : "One-tap launch from your home screen on Android & iPhone. Offline app shell activates on the published app."}
            </p>
          </div>
        </div>

        {!isInstalled && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleInstallClick} className="gap-2">
              <Download className="size-4" />
              {deferredPrompt
                ? lang === "ar"
                  ? "تثبيت التطبيق"
                  : "Install App"
                : lang === "ar"
                  ? "طريقة التثبيت (آيفون / أندرويد)"
                  : "Install Guide (iOS / Android)"}
            </Button>
          </div>
        )}
      </div>

      {(showIosGuide || !deferredPrompt) && !isInstalled && (
        <div className="mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-muted/60 p-3.5">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <Share className="size-4 text-primary" />
              {lang === "ar" ? "آيفون (Safari)" : "iPhone (Safari)"}
            </p>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-muted-foreground">
              <li>{lang === "ar" ? "افتح التطبيق في متصفح Safari." : "Open the app in Safari."}</li>
              <li>{lang === "ar" ? "اضغط على زر المشاركة (Share) أسفل الشاشة." : "Tap the Share button at the bottom."}</li>
              <li>{lang === "ar" ? "اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة»." : "Choose 'Add to Home Screen', then tap Add."}</li>
            </ol>
          </div>

          <div className="rounded-xl bg-muted/60 p-3.5">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <Download className="size-4 text-primary" />
              {lang === "ar" ? "أندرويد (Chrome)" : "Android (Chrome)"}
            </p>
            <ol className="mt-2 list-inside list-decimal space-y-1 text-muted-foreground">
              <li>{lang === "ar" ? "افتح التطبيق في متصفح Chrome." : "Open the app in Chrome."}</li>
              <li>{lang === "ar" ? "اضغط على «تثبيت التطبيق» أو قائمة المتصفح (⋮)." : "Tap 'Install App' or the browser menu (⋮)."}</li>
              <li>{lang === "ar" ? "أكّد الإضافة ليظهر أيقونة مستر رغيف على شاشتك." : "Confirm to place the MR RGHIF icon on your screen."}</li>
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}