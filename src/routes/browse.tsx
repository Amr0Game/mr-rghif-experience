import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Plus,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatSar } from "@/data/catalogue";
import { useAppStore } from "@/lib/app-store";
import { getCustomerMessage } from "@/lib/customer-messages";

export const Route = createFileRoute("/browse")({
  head: () => ({
    meta: [
      { title: "تصفح الأصناف | مستر رغيف - MR RGHIF" },
      {
        name: "description",
        content: "تصفح أصناف مستر رغيف الرسمية واختر طلبك.",
      },
      {
        property: "og:title",
        content: "تصفح الأصناف | مستر رغيف - MR RGHIF",
      },
      {
        property: "og:description",
        content: "تصفح أصناف مستر رغيف الرسمية واختر طلبك.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrowsePage,
});

function BrowsePage() {
  const {
    lang,
    catalogue,
    catalogueLoading,
    catalogueError,
    refreshCatalogue,
    addToCart,
  } = useAppStore();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [welcomeBanner, setWelcomeBanner] = useState<string>("");

  const isArabic = lang === "ar";

  useEffect(() => {
    if (isArabic) {
      setWelcomeBanner(getCustomerMessage("welcome"));
    }
  }, [isArabic]);

  const visibleProducts = useMemo(() => {
    if (!catalogue) return [];

    if (selectedCategory === "all") {
      return catalogue.products;
    }

    return catalogue.products.filter(
      (product) => product.category_id === selectedCategory
    );
  }, [catalogue, selectedCategory]);

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    if (isArabic) {
      toast(getCustomerMessage("selection"));
    }
  };

  const handleQuickAdd = (productId: string, productName: string) => {
    addToCart({
      itemId: productId,
      quantity: 1,
      addonIds: [],
      optionValueIds: [],
      notes: "",
    });

    toast.success(
      isArabic
        ? `تمت إضافة ${productName} — ${getCustomerMessage("add_to_cart")}`
        : `${productName} added to cart`
    );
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
              ? "جاري تحميل الأصناف من قاعدة البيانات..."
              : "Loading products from the database..."}
          </p>
        </div>
      </main>
    );
  }

  if (!catalogue && catalogueError) {
    return (
      <main className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-4">
        <section
          className="w-full rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center"
          role="alert"
        >
          <AlertCircle className="mx-auto size-9 text-destructive" />
          <h1 className="mt-4 text-xl font-bold">
            {isArabic ? "تعذر تحميل الأصناف" : "Unable to load products"}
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

  if (!catalogue) {
    return null;
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {isArabic ? "تصفح الأصناف" : "Browse Products"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isArabic
              ? "اختر من أصناف مستر رغيف وأضف طلبك إلى السلة"
              : "Explore MR RGHIF products and add your choice to the cart"}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-fit gap-2"
          onClick={() => void refreshCatalogue()}
          disabled={catalogueLoading}
        >
          {catalogueLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <RefreshCw className="size-4" />
          )}
          {isArabic ? "تحديث الأصناف" : "Refresh products"}
        </Button>
      </header>

      {catalogueError && (
        <div
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="status"
        >
          {catalogueError}
        </div>
      )}

      {isArabic && welcomeBanner && (
        <div className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm font-semibold text-foreground">
          {welcomeBanner}
        </div>
      )}

      <section
        className="flex gap-2 overflow-x-auto pb-2"
        aria-label={isArabic ? "تصنيفات الأصناف" : "Product categories"}
      >
        <Button
          type="button"
          size="sm"
          variant={selectedCategory === "all" ? "default" : "outline"}
          className="shrink-0 rounded-full"
          onClick={() => handleSelectCategory("all")}
        >
          {isArabic ? "الكل" : "All"} ({catalogue.products.length})
        </Button>

        {catalogue.categories.map((category) => {
          const count = catalogue.products.filter(
            (product) => product.category_id === category.id
          ).length;

          return (
            <Button
              key={category.id}
              type="button"
              size="sm"
              variant={selectedCategory === category.id ? "default" : "outline"}
              className="shrink-0 rounded-full"
              onClick={() => handleSelectCategory(category.id)}
            >
              {isArabic
                ? category.name_ar
                : category.name_en || category.name_ar}{" "}
              ({count})
            </Button>
          );
        })}
      </section>
      {visibleProducts.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border p-8 text-center">
          <p className="text-base font-semibold text-foreground">
            {isArabic
              ? "لا توجد أصناف في هذا التصنيف حالياً"
              : "No products in this category right now"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {isArabic
              ? "يمكنك اختيار تصنيف آخر أو العودة إلى جميع الأصناف"
              : "Choose another category or view all products"}
          </p>
          {selectedCategory !== "all" && (
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => handleSelectCategory("all")}
            >
              {isArabic ? "عرض جميع الأصناف" : "Show all products"}
            </Button>
          )}
        </section>
      ) : (
        <section
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label={isArabic ? "قائمة الأصناف" : "Products"}
        >
          {visibleProducts.map((product) => {
            const name = isArabic
              ? product.name_ar
              : product.name_en || product.name_ar;

            const description = isArabic
              ? product.description_ar
              : product.description_en || product.description_ar;

            const category = catalogue.categories.find(
              (item) => item.id === product.category_id
            );

            const categoryName = category
              ? isArabic
                ? category.name_ar
                : category.name_en || category.name_ar
              : "";

            const requiresCustomization = product.option_groups.some(
              (group) => group.is_required && group.min_select > 0
            );

            return (
              <article
                key={product.id}
                className="surface-card flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={name}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex aspect-[16/10] w-full items-center justify-center bg-muted/40"
                    aria-hidden="true"
                  >
                    <span className="text-sm text-muted-foreground">
                      {isArabic ? "مستر رغيف" : "MR RGHIF"}
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    {categoryName && (
                      <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
                        {categoryName}
                      </span>
                    )}

                    <span className="shrink-0 text-base font-bold text-primary">
                      {formatSar(product.price, lang)}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-foreground">
                    {name}
                  </h2>

                  {description && (
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                      {description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <Button
                      asChild
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2"
                    >
                      <Link
                        to="/item/$itemId"
                        params={{ itemId: product.id }}
                      >
                        <SlidersHorizontal className="size-4" />
                        {isArabic ? "التفاصيل والتخصيص" : "Details"}
                      </Link>
                    </Button>

                    {!requiresCustomization && (
                      <Button
                        type="button"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => handleQuickAdd(product.id, name)}
                      >
                        <Plus className="size-4" />
                        {isArabic ? "أضف" : "Add"}
                      </Button>
                    )}
                  </div>

                  {requiresCustomization && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {isArabic
                        ? "يتطلب هذا الصنف اختيار خيارات التخصيص قبل إضافته"
                        : "This product requires customization before adding"}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
