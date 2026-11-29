import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatSar } from "@/data/catalogue";
import { calculateEntryUnitPrice, useAppStore } from "@/lib/app-store";

export const Route = createFileRoute("/item/$itemId")({
  head: () => ({
    meta: [
      { title: "تفاصيل الصنف | مستر رغيف — MR RGHIF" },
      {
        name: "description",
        content: "تفاصيل أصناف مستر رغيف وخيارات التخصيص والطلب.",
      },
      {
        property: "og:title",
        content: "تفاصيل الصنف | مستر رغيف — MR RGHIF",
      },
      {
        property: "og:description",
        content: "اختر خياراتك وأضف طلبك إلى السلة.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ItemDetailPage,
});

function ItemDetailPage() {
  const { itemId } = Route.useParams();
  const navigate = useNavigate();

  const {
    lang,
    isRtl,
    catalogue,
    catalogueLoading,
    catalogueError,
    refreshCatalogue,
    addToCart,
  } = useAppStore();

  const isArabic = lang === "ar";

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string[]>
  >({});
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  const product = catalogue?.products.find(
    (item) => item.id === itemId,
  );

  const selectedOptionValueIds = useMemo(
    () => Object.values(selectedOptions).flat(),
    [selectedOptions],
  );

  const invalidGroups = useMemo(() => {
    if (!product) return [];

    return product.option_groups.filter((group) => {
      const selectedCount = selectedOptions[group.id]?.length ?? 0;
      const minimum = group.is_required
        ? Math.max(1, group.min_select)
        : group.min_select;

      return (
        selectedCount < minimum ||
        selectedCount > group.max_select
      );
    });
  }, [product, selectedOptions]);

  const invalidGroupConfiguration = useMemo(() => {
    if (!product) return false;

    return product.option_groups.some((group) => {
      const minimum = group.is_required
        ? Math.max(1, group.min_select)
        : group.min_select;

      return (
        group.max_select < minimum ||
        group.max_select < 0 ||
        group.min_select < 0
      );
    });
  }, [product]);

  const unitPrice = product && catalogue
    ? calculateEntryUnitPrice(
        {
          itemId: product.id,
          addonIds,
          optionValueIds: selectedOptionValueIds,
        },
        catalogue,
      )
    : 0;

  const lineTotal = unitPrice * quantity;

  const toggleOption = (
    groupId: string,
    optionId: string,
    maxSelect: number,
  ) => {
    setSelectedOptions((previous) => {
      const current = previous[groupId] ?? [];

      if (current.includes(optionId)) {
        return {
          ...previous,
          [groupId]: current.filter((id) => id !== optionId),
        };
      }

      if (maxSelect <= 0) return previous;

      if (maxSelect === 1) {
        return {
          ...previous,
          [groupId]: [optionId],
        };
      }

      if (current.length >= maxSelect) {
        toast.error(
          isArabic
            ? `يمكنك اختيار ${maxSelect} فقط من هذه المجموعة`
            : `You can select up to ${maxSelect} options`,
        );

        return previous;
      }

      return {
        ...previous,
        [groupId]: [...current, optionId],
      };
    });
  };

  const toggleAddon = (addonId: string) => {
    setAddonIds((previous) =>
      previous.includes(addonId)
        ? previous.filter((id) => id !== addonId)
        : [...previous, addonId],
    );
  };

  const handleAdd = () => {
    if (!product || !catalogue) return;

    if (invalidGroupConfiguration) {
      toast.error(
        isArabic
          ? "إعدادات خيارات هذا الصنف غير مكتملة. يرجى التواصل مع المطعم."
          : "This product has an invalid option configuration. Please contact the restaurant.",
      );
      return;
    }

    if (invalidGroups.length > 0) {
      toast.error(
        isArabic
          ? "يرجى إكمال خيارات التخصيص المطلوبة قبل الإضافة."
          : "Please complete the required customization options.",
      );
      return;
    }

    addToCart({
      itemId: product.id,
      quantity,
      addonIds,
      optionValueIds: selectedOptionValueIds,
      notes: notes.trim().slice(0, 180),
    });

    toast.success(
      isArabic
        ? "تمت إضافة الصنف إلى السلة"
        : "Product added to cart",
    );

    void navigate({ to: "/cart" });
  };

  if (catalogueLoading && !catalogue) {
    return (
      <main
        className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-4"
        aria-live="polite"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="size-9 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            {isArabic
              ? "جاري تحميل تفاصيل الصنف..."
              : "Loading product details..."}
          </p>
        </div>
      </main>
    );
  }

  if (!catalogue && catalogueError) {
    return (
      <main className="mx-auto flex min-h-[55vh] max-w-2xl items-center justify-center px-4 py-10">
        <section
          className="w-full rounded-xl border border-destructive/30 bg-card p-6 text-center"
          role="alert"
        >
          <AlertCircle className="mx-auto size-9 text-destructive" />

          <h1 className="mt-4 text-xl font-bold">
            {isArabic
              ? "تعذر تحميل بيانات الصنف"
              : "Unable to load product data"}
          </h1>

          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            {catalogueError}
          </p>

          <Button
            className="mt-5 gap-2"
            onClick={() => void refreshCatalogue()}
          >
            <RefreshCw className="size-4" />
            {isArabic ? "إعادة المحاولة" : "Try again"}
          </Button>
        </section>
      </main>
    );
  }

  if (!product || !catalogue) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <AlertCircle className="mx-auto size-9 text-muted-foreground" />

        <h1 className="mt-4 text-2xl font-bold text-foreground">
          {isArabic ? "الصنف غير موجود" : "Product not found"}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {isArabic
            ? "قد يكون الصنف غير متاح أو تم إيقافه."
            : "This product may be unavailable or inactive."}
        </p>

        <Button asChild className="mt-6">
          <Link to="/browse">
            {isArabic ? "العودة إلى الأصناف" : "Back to products"}
          </Link>
        </Button>
      </main>
    );
  }

  const productName = isArabic
    ? product.name_ar
    : product.name_en || product.name_ar;

  const productDescription = isArabic
    ? product.description_ar
    : product.description_en || product.description_ar;

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="gap-1.5 px-2"
      >
        <Link to="/browse">
          {isRtl ? (
            <ArrowRight className="size-4" />
          ) : (
            <ArrowLeft className="size-4" />
          )}
          {isArabic ? "العودة للتصفح" : "Back to Browse"}
        </Link>
      </Button>

      <section className="surface-card space-y-6 overflow-hidden rounded-xl">
        {product.image_url && (
          <img
            src={product.image_url}
            alt={productName}
            className="aspect-[16/9] w-full object-cover"
          />
        )}

        <div className="space-y-6 p-5 sm:p-6">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
                {productName}
              </h1>

              {productDescription && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {productDescription}
                </p>
              )}
            </div>

            <p className="shrink-0 text-xl font-extrabold text-primary">
              {formatSar(product.price, lang)}
            </p>
          </header>

          {product.option_groups.map((group) => {
            const selected = selectedOptions[group.id] ?? [];

            const minimum = group.is_required
              ? Math.max(1, group.min_select)
              : group.min_select;

            const groupName = isArabic
              ? group.name_ar
              : group.name_en || group.name_ar;

            return (
              <fieldset
                key={group.id}
                className="space-y-3 border-t border-border pt-5"
              >
                <legend className="w-full pb-1 text-sm font-bold text-foreground">
                  <span>{groupName}</span>

                  {group.is_required && (
                    <span className="ms-2 text-xs font-medium text-destructive">
                      {isArabic ? "مطلوب" : "Required"}
                    </span>
                  )}

                  <span className="ms-2 text-xs font-normal text-muted-foreground">
                    {group.max_select === 1
                      ? isArabic
                        ? "اختر خياراً واحداً"
                        : "Choose one option"
                      : isArabic
                        ? `اختر حتى ${group.max_select}`
                        : `Choose up to ${group.max_select}`}
                  </span>
                </legend>

                {group.values.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {isArabic
                      ? "لا توجد خيارات متاحة لهذه المجموعة حالياً."
                      : "No options are currently available for this group."}
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {group.values.map((option) => {
                      const isSelected = selected.includes(option.id);

                      const optionName = isArabic
                        ? option.name_ar
                        : option.name_en || option.name_ar;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isSelected}
                          disabled={
                            !isSelected &&
                            (group.max_select <= 0 ||
                              selected.length >= group.max_select)
                          }
                          onClick={() =>
                            toggleOption(
                              group.id,
                              option.id,
                              group.max_select,
                            )
                          }
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            isSelected
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border bg-background text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <span className="font-medium">
                            {optionName}
                          </span>

                          <span className="shrink-0 font-bold text-primary">
                            {option.price_delta > 0
                              ? `+${formatSar(option.price_delta, lang)}`
                              : formatSar(option.price_delta, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className="text-xs text-muted-foreground">
                  {isArabic
                    ? `تم اختيار ${selected.length} من ${group.max_select}`
                    : `${selected.length} of ${group.max_select} selected`}
                  {minimum > 0 &&
                    ` · ${
                      isArabic
                        ? `الحد الأدنى ${minimum}`
                        : `Minimum ${minimum}`
                    }`}
                </p>
              </fieldset>
            );
          })}

          {catalogue.addons.length > 0 && (
            <fieldset className="space-y-3 border-t border-border pt-5">
              <legend className="text-sm font-bold text-foreground">
                {isArabic ? "إضافات اختيارية" : "Optional Add-ons"}
              </legend>

              <div className="space-y-2">
                {catalogue.addons.map((addon) => {
                  const checked = addonIds.includes(addon.id);

                  const addonName = isArabic
                    ? addon.name_ar
                    : addon.name_en || addon.name_ar;

                  return (
                    <button
                      key={addon.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-colors ${
                        checked
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted/60"
                      }`}
                    >
                      <span className="font-medium">{addonName}</span>

                      <span className="shrink-0 font-bold text-primary">
                        +{formatSar(addon.price, lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="space-y-2 border-t border-border pt-5">
            <Label htmlFor="item-notes">
              {isArabic
                ? "ملاحظات خاصة (اختياري)"
                : "Special notes (optional)"}
            </Label>

            <Textarea
              id="item-notes"
              maxLength={180}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={
                isArabic
                  ? "مثال: بدون مخلل، تقطيع نصفين..."
                  : "e.g. No pickles, cut in half..."
              }
            />

            <p className="text-end text-xs text-muted-foreground">
              {notes.length}/180
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-foreground">
                {isArabic ? "الكمية" : "Quantity"}
              </span>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  aria-label={isArabic ? "تقليل الكمية" : "Decrease quantity"}
                >
                  <Minus className="size-4" />
                </Button>

                <span className="min-w-8 text-center text-lg font-bold tabular-nums">
                  {quantity}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={quantity >= 20}
                  onClick={() =>
                    setQuantity((current) => Math.min(20, current + 1))
                  }
                  aria-label={isArabic ? "زيادة الكمية" : "Increase quantity"}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-foreground">
                {isArabic ? "الإجمالي" : "Total"}
              </span>

              <span className="text-xl font-extrabold text-primary">
                {formatSar(lineTotal, lang)}
              </span>
            </div>

            {invalidGroups.length > 0 && (
              <p className="text-xs text-destructive" role="status">
                {isArabic
                  ? "أكمل خيارات التخصيص المطلوبة للمتابعة."
                  : "Complete the required options to continue."}
              </p>
            )}

            {invalidGroupConfiguration && (
              <p className="text-xs text-destructive" role="alert">
                {isArabic
                  ? "يوجد تعارض في إعدادات خيارات هذا الصنف. لا يمكن إتمام الإضافة حالياً."
                  : "This product has conflicting option settings. It cannot be added right now."}
              </p>
            )}

            <Button
              type="button"
              size="lg"
              className="w-full gap-2"
              disabled={
                invalidGroups.length > 0 ||
                invalidGroupConfiguration ||
                catalogueLoading
              }
              onClick={handleAdd}
            >
              <ShoppingBag className="size-4" />
              {isArabic ? "أضف إلى السلة" : "Add to Cart"}
              <span>•</span>
              {formatSar(lineTotal, lang)}
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
