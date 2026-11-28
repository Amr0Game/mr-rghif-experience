import { supabase } from "@/lib/supabase";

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

function toNumber(value: number | string | null): number {
  const result = Number(value ?? 0);

  if (!Number.isFinite(result)) {
    throw new CatalogueServiceError("قيمة سعر غير صالحة في الكتالوج");
  }

  return result;
}export async function getCatalogue(): Promise<CatalogueData> {
  const [
    categoriesResult,
    productsResult,
    groupsResult,
    valuesResult,
    addonsResult,
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("id,name_ar,name_en,sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),

    supabase
      .from("products")
      .select(
        "id,category_id,name_ar,name_en,description_ar,description_en,price,image_url,sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),

    supabase
      .from("product_option_groups")
      .select(
        "id,product_id,name_ar,name_en,is_required,min_select,max_select,sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),

    supabase
      .from("product_option_values")
      .select("id,group_id,name_ar,name_en,price_delta,sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),

    supabase
      .from("addons")
      .select("id,name_ar,name_en,price,sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  const errors = [
    categoriesResult.error,
    productsResult.error,
    groupsResult.error,
    valuesResult.error,
    addonsResult.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    console.error("Catalogue loading failed:", errors);

    throw new CatalogueServiceError(
      "تعذر تحميل الأصناف حالياً. حاول مرة أخرى."
    );
  }

  const categories: CatalogueCategory[] = (
    categoriesResult.data ?? []
  ).map((item) => ({
    id: item.id,
    name_ar: item.name_ar,
    name_en: item.name_en,
    sort_order: item.sort_order,
  }));

  const valuesByGroup = new Map<string, CatalogueOptionValue[]>();

  for (const item of valuesResult.data ?? []) {
    const values = valuesByGroup.get(item.group_id) ?? [];

    values.push({
      id: item.id,
      name_ar: item.name_ar,
      name_en: item.name_en,
      price_delta: toNumber(item.price_delta),
      sort_order: item.sort_order,
    });

    valuesByGroup.set(item.group_id, values);
  }

  const groupsByProduct = new Map<string, CatalogueOptionGroup[]>();

  for (const item of groupsResult.data ?? []) {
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

  const products: CatalogueProduct[] = (
    productsResult.data ?? []
  ).map((item) => ({
    id: item.id,
    category_id: item.category_id,
    name_ar: item.name_ar,
    name_en: item.name_en,
    description_ar: item.description_ar,
    description_en: item.description_en,
    price: toNumber(item.price),
    image_url: item.image_url,
    sort_order: item.sort_order,
    option_groups: groupsByProduct.get(item.id) ?? [],
  }));

  const addons: CatalogueAddon[] = (
    addonsResult.data ?? []
  ).map((item) => ({
    id: item.id,
    name_ar: item.name_ar,
    name_en: item.name_en,
    price: toNumber(item.price),
    sort_order: item.sort_order,
  }));

  return {
    categories,
    products,
    addons,
  };
}

export async function getProductById(
  productId: string
): Promise<CatalogueProduct | null> {
  if (!productId) {
    return null;
  }

  const catalogue = await getCatalogue();

  return (
    catalogue.products.find((product) => product.id === productId) ?? null
  );
}

export async function getProductsByCategory(
  categoryId: string
): Promise<CatalogueProduct[]> {
  if (!categoryId) {
    return [];
  }

  const catalogue = await getCatalogue();

  return catalogue.products.filter(
    (product) => product.category_id === categoryId
  );
}

