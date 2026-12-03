import { trimStoryField } from "@/lib/admin/product-story";
import { isPantsCategory } from "@/lib/admin/product-variant-presets";
import {
  DEFAULT_PRODUCT_BRAND,
  DEFAULT_PRODUCT_COLLECTION,
  isProductBrand,
  isProductCategory,
  isProductCollection,
  isProductSize,
  normalizePrintPlacement,
  normalizeProductCategory,
  normalizePantWaistSize,
  normalizePublishStatus,
  parseColorDeclinations,
  PANT_WAIST_MAX,
  PANT_WAIST_MIN,
  type Brand,
  type ProductCategory,
  type ProductCollection,
  type ProductPrintPlacement,
  type ProductPublishStatus,
  type ProductSize,
} from "@/lib/admin/types";
import { normalizeCrmProductNameField } from "@/lib/validations/price-family";

export type ParsedProductFields = {
  sku: string;
  name: string;
  variant: string;
  description: string;
  fabrication: string;
  limitedEdition: string;
  materials: string;
  sizeGuide: string;
  printPlacement: ProductPrintPlacement;
  category: ProductCategory;
  brand: Brand;
  collection: ProductCollection;
  price: number;
  sizes: ProductSize[];
  stock: number;
  stockDelta?: number;
  publishStatus: ProductPublishStatus;
  colorDeclinations?: string[];
};

const STORY_KEYS = ["description", "fabrication", "limitedEdition", "materials", "sizeGuide"] as const;

function parsePrintPlacement(getValue: (key: string) => string): ProductPrintPlacement {
  return normalizePrintPlacement(getValue("printPlacement"));
}

function parseStoryFields(
  getValue: (key: string) => string,
  partial: boolean,
  has: (key: string) => boolean,
  fields: Partial<ParsedProductFields>,
): void {
  for (const key of STORY_KEYS) {
    if (!partial || has(key)) {
      fields[key] = trimStoryField(getValue(key));
    }
  }
}

export function parseSizes(value: string, category?: ProductCategory): ProductSize[] | null {
  const sizes = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const waist = normalizePantWaistSize(item);
      if (waist) return waist;
      return item.toUpperCase();
    });
  if (sizes.length === 0 || !sizes.every(isProductSize)) return null;
  const unique = Array.from(new Set(sizes)) as ProductSize[];
  if (category === "Caps") {
    const tu = unique.filter((item) => item === "TU");
    return tu.length > 0 ? tu : null;
  }
  if (category && isPantsCategory(category)) return unique;
  return unique;
}

export function parseProductFields(
  source: FormData | Record<string, unknown>,
  options?: { partial?: boolean },
): { fields: Partial<ParsedProductFields>; error: string | null } {
  const getValue = (key: string): string => {
    if (source instanceof FormData) return String(source.get(key) ?? "");
    const value = source[key];
    if (typeof value === "string" || typeof value === "number") return String(value);
    return "";
  };

  const has = (key: string): boolean => {
    if (source instanceof FormData) return source.has(key);
    return Object.prototype.hasOwnProperty.call(source, key);
  };

  const partial = options?.partial === true;
  const fields: Partial<ParsedProductFields> = {};

  if (!partial || has("sku")) {
    const sku = getValue("sku").trim().slice(0, 32);
    if (sku.length < 2) return { fields, error: "Référence (SKU) invalide." };
    fields.sku = sku.replace(/\s+/g, "");
  }

  if (!partial || has("name")) {
    const name = getValue("name").trim();
    if (name.length < 2 || name.length > 80) return { fields, error: "Nom du produit invalide." };
    fields.name = normalizeCrmProductNameField(name);
  }

  if (!partial || has("variant")) {
    fields.variant = getValue("variant").trim().slice(0, 80);
  } else if (!partial) {
    fields.variant = "";
  }

  if (!partial || STORY_KEYS.some((key) => has(key))) {
    parseStoryFields(getValue, partial, has, fields);
  }

  if (!partial || has("printPlacement")) {
    fields.printPlacement = parsePrintPlacement(getValue);
  }

  if (!partial || has("category")) {
    const category = normalizeProductCategory(getValue("category").trim() || "T-shirts");
    if (!isProductCategory(category)) return { fields, error: "Catégorie invalide." };
    fields.category = category;
  }

  if (!partial || has("price")) {
    const price = Number(getValue("price"));
    if (!Number.isFinite(price) || price <= 0 || price > 10000) {
      return { fields, error: "Prix invalide." };
    }
    fields.price = Math.round(price * 100) / 100;
  }

  if (!partial || has("stockDelta")) {
    if (has("stockDelta")) {
      const stockDelta = Number(getValue("stockDelta"));
      if (!Number.isInteger(stockDelta) || stockDelta < -9999 || stockDelta > 9999) {
        return { fields, error: "Écart de stock invalide." };
      }
      fields.stockDelta = stockDelta;
    }
  }

  if (!partial || has("stock")) {
    if (has("stock") && !has("stockDelta")) {
      const stock = Number(getValue("stock"));
      if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
        return { fields, error: "Stock invalide." };
      }
      fields.stock = stock;
    }
  }

  if (!partial || has("publishStatus")) {
    fields.publishStatus = normalizePublishStatus(getValue("publishStatus").trim().toLowerCase());
  } else if (!partial) {
    fields.publishStatus = "live";
  }

  if (!partial || has("sizes")) {
    const categoryForSizes =
      fields.category ?? normalizeProductCategory(getValue("category").trim() || "T-shirts");
    const sizes = parseSizes(getValue("sizes"), categoryForSizes);
    if (!sizes) {
      const category = categoryForSizes;
      const message =
        category === "Pants"
          ? `Sélectionne au moins un tour de taille (${PANT_WAIST_MIN}–${PANT_WAIST_MAX}).`
          : "Sélectionne au moins une taille (S, M, L, XL).";
      return { fields, error: message };
    }
    fields.sizes = sizes;
  }

  if (!partial || has("colorDeclinations")) {
    fields.colorDeclinations = parseColorDeclinations(getValue("colorDeclinations"));
  }

  if (!partial || has("brand")) {
    const brand = (getValue("brand").trim() || DEFAULT_PRODUCT_BRAND) as string;
    if (!isProductBrand(brand)) {
      return {
        fields,
        error: "Marque invalide. Valeurs acceptées : DINGRY, ROCK THE STREET, FYMA.",
      };
    }
    fields.brand = brand;
  } else if (!partial) {
    fields.brand = DEFAULT_PRODUCT_BRAND;
  }

  if (!partial || has("collection")) {
    const raw = getValue("collection").trim();
    const collection =
      raw || (!partial && !has("collection") ? DEFAULT_PRODUCT_COLLECTION : raw);
    if (collection.length < 1 || collection.length > 40) {
      return { fields, error: "Collection invalide (1 à 40 caractères)." };
    }
    if (!isProductCollection(collection)) {
      return {
        fields,
        error: "Collection invalide. Valeurs acceptées : Signature, DINGRY MADA, Édition limitée.",
      };
    }
    fields.collection = collection;
  } else if (!partial) {
    fields.collection = DEFAULT_PRODUCT_COLLECTION;
  }

  if (fields.collection === "DINGRY MADA") {
    if (fields.brand !== undefined && fields.brand !== "DINGRY") {
      return {
        fields,
        error: "La collection DINGRY MADA exige la marque DINGRY.",
      };
    }
    if (partial && fields.brand === undefined) {
      return {
        fields,
        error: "Envoie la marque DINGRY avec la collection DINGRY MADA.",
      };
    }
  }

  const resolvedCategory =
    fields.category ?? normalizeProductCategory(getValue("category").trim() || "T-shirts");

  if (resolvedCategory === "Pants" && (!partial || has("variant"))) {
    const rawVariant = fields.variant ?? getValue("variant").trim();
    const waist = normalizePantWaistSize(rawVariant);
    if (!waist) {
      return {
        fields,
        error: `Tour de taille variante invalide (${PANT_WAIST_MIN}–${PANT_WAIST_MAX}).`,
      };
    }
    fields.variant = waist;
  }

  return { fields, error: null };
}
