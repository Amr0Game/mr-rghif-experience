import { supabaseSelect } from "@/lib/supabase";

export type CatalogueCategory = {
  id: string;
  name_ar: string;
  name_en: string | null;
  sort_order: number;
};

export type CatalogueOptionValue = {
  id: string;
  name_ar: string;
  name_en: string | null;
  price_delta: number;
  sort_order: number;
};

export type CatalogueOptionGroup = {
  id: string;
  product_id: string;
  name_ar: string;
  name_en: string | null;
  is_required: boolean;
  min_select: number;
  max_select: number;
  sort_order: number;
  values: CatalogueOptionValue[];
};

export type CatalogueAddon = {
  id: string;
  name_ar: string;
  name_en: string | null;
  price: number;
  sort_order: number;
};

export type CatalogueProduct = {
  id: string;
  category_id: string;
  name_ar: string;
  name_en: string | null;
  description_ar: string | null;
  description_en: string | null;
  price: number;
  image_url: string | null;
  sort_order: number;
  option_groups: CatalogueOptionGroup[];
};

export type CatalogueData = {
  categories: CatalogueCategory[];
  products: CatalogueProduct[];
  addons: CatalogueAddon[];
};

export class CatalogueServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CatalogueServiceError";
  }
}

type DatabaseNumber = number | string | null;

type CategoryRow = {
  id: string;
  name_ar: string;
  name_en: string | null;
  sort_order: number;
};

type ProductRow = {
  id: string;
  category_id: string;
  name_ar: string;
  name_en: string | null;
  description_ar: string | null;
  description_en: string | null;
  price: DatabaseNumber;
  image_url: string | null;
  sort_order: number;
};

type OptionGroupRow = {
  id: string;
  product_id: string;
  name_ar: string;
  name_en: string | null;
  is_required: boolean;
  min_select: number;
  max_select: number;
  sort_order: number;
};

type OptionValueRow = {
  id: string;
  group_id: string;
  name_ar: string;
  name_en: string | null;
  price_delta: DatabaseNumber;
  sort_order: number;
};

type AddonRow = {
  id: string;
  name_ar: string;
  name_en: string | null;
  price: DatabaseNumber;
  sort_order: number;
};

function toNumber(value: DatabaseNumber, fieldName: string): number {
  if (value === null || value === undefined || value === "") {
    throw new CatalogueServiceError(
      `قيمة ${fieldName} غير موجودة في قاعدة البيانات.`,
    );
  }

  const result = Number(value);

  if (!Number.isFinite(result)) {
    throw new CatalogueServiceError(
      `قيمة ${fieldName} غير صالحة في الكتالوج.`,
    );
  }

  return result;
}

function buildActiveSelectQuery(
  table: string,
  columns: string,
): string {
  const params = new URLSearchParams();

  params.set("select", columns);
  params.set("is_active", "eq.true");
  params.set("order", "sort_order.asc");

  return `${table}?${params.toString()}`;
}

export async function getCatalogue(): Promise<CatalogueData> {
  try {
    const [
      categoriesRows,
      productsRows,
      groupsRows,
      valuesRows,
      addonsRows,
    ] = await Promise.all([
      supabaseSelect<CategoryRow[]>(
        buildActiveSelectQuery(
          "categories",
          "id,name_ar,name_en,sort_order",
        ),
      ),

      supabaseSelect<ProductRow[]>(
        buildActiveSelectQuery(
          "products",
          [
            "id",
            "category_id",
            "name_ar",
            "name_en",
            "description_ar",
            "description_en",
            "price",
            "image_url",
            "sort_order",
          ].join(","),
        ),
      ),

      supabaseSelect<OptionGroupRow[]>(
        buildActiveSelectQuery(
          "product_option_groups",
          [
            "id",
            "product_id",
            "name_ar",
            "name_en",
            "is_required",
            "min_select",
            "max_select",
            "sort_order",
          ].join(","),
        ),
      ),

      supabaseSelect<OptionValueRow[]>(
        buildActiveSelectQuery(
          "product_option_values",
          [
            "id",
            "group_id",
            "name_ar",
            "name_en",
            "price_delta",
            "sort_order",
          ].join(","),
        ),
      ),

      supabaseSelect<AddonRow[]>(
        buildActiveSelectQuery(
          "addons",
          "id,name_ar,name_en,price,sort_order",
        ),
      ),
    ]);

    const categories: CatalogueCategory[] = categoriesRows.map(
      (item) => ({
        id: item.id,
        name_ar: item.name_ar,
        name_en: item.name_en,
        sort_order: item.sort_order,
      }),
    );

    const valuesByGroup = new Map<
      string,
      CatalogueOptionValue[]
    >();

    for (const item of valuesRows) {
      const values = valuesByGroup.get(item.group_id) ?? [];

      values.push({
        id: item.id,
        name_ar: item.name_ar,
        name_en: item.name_en,
        price_delta: toNumber(
          item.price_delta,
          "سعر خيار التخصيص",
        ),
        sort_order: item.sort_order,
      });

      valuesByGroup.set(item.group_id, values);
    }

    const groupsByProduct = new Map<
      string,
      CatalogueOptionGroup[]
    >();

    for (const item of groupsRows) {
      const groups = groupsByProduct.get(item.product_id) ?? [];

      groups.push({
        id: item.id,
        product_id: item.product_id,
        name_ar: item.name_ar,
        name_en: item.name_en,
        is_required: item.is_required,
        min_select: item.min_select,
        max_select: item.max_select,
        sort_order: item.sort_order,
        values: valuesByGroup.get(item.id) ?? [],
      });

      groupsByProduct.set(item.product_id, groups);
    }

    const products: CatalogueProduct[] = productsRows.map(
      (item) => ({
        id: item.id,
        category_id: item.category_id,
        name_ar: item.name_ar,
        name_en: item.name_en,
        description_ar: item.description_ar,
        description_en: item.description_en,
        price: toNumber(item.price, "سعر المنتج"),
        image_url: item.image_url,
        sort_order: item.sort_order,
        option_groups: groupsByProduct.get(item.id) ?? [],
      }),
    );

    const addons: CatalogueAddon[] = addonsRows.map(
      (item) => ({
        id: item.id,
        name_ar: item.name_ar,
        name_en: item.name_en,
        price: toNumber(item.price, "سعر الإضافة"),
        sort_order: item.sort_order,
      }),
    );

    return {
      categories,
      products,
      addons,
    };
  } catch (error) {
    console.error("Catalogue loading failed:", error);

    if (error instanceof CatalogueServiceError) {
      throw error;
    }

    throw new CatalogueServiceError(
      "تعذر تحميل الأصناف حالياً. تحقق من اتصال قاعدة البيانات وحاول مرة أخرى.",
    );
  }
}

export async function getProductById(
  productId: string,
): Promise<CatalogueProduct | null> {
  if (!productId || typeof productId !== "string") {
    return null;
  }

  const catalogue = await getCatalogue();

  return (
    catalogue.products.find(
      (product) => product.id === productId,
    ) ?? null
  );
}

export async function getProductsByCategory(
  categoryId: string,
): Promise<CatalogueProduct[]> {
  if (!categoryId || typeof categoryId !== "string") {
    return [];
  }

  const catalogue = await getCatalogue();

  return catalogue.products.filter(
    (product) => product.category_id === categoryId,
  );
}
