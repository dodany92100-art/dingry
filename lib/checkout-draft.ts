import type { ShopProduct } from "@/lib/catalog";

export const PERSONALIZATION_SURCHARGE_EUR = 5;
/** Aligné sur `PERSONALIZATION_CART_MAX` (lib/shop-view) et checkout API. */
export const STORED_CART_PERSONALIZATION_MAX = 80;
const CART_KEY = "dingry-cart";
const CART_PRODUCT_IMAGE_MAX = 2048;
const CART_PRODUCT_NAME_MAX = 120;
const CART_PRODUCT_VARIANT_MAX = 120;
const CART_PRODUCT_DESCRIPTION_MAX = 800;
const CART_PRODUCT_CATEGORY_MAX = 40;
const CONFIRMATION_KEY = "dingry-checkout-confirmation";
const PENDING_ORDER_KEY = "dingry-checkout-pending-order";

export type StoredCartItem = {
  product: ShopProduct;
  size: string;
  qty: number;
  personalization?: string;
  /** Clé option parent (`ROUGE`, `NOIR`…) — SKU combiné au checkout. */
  selectedOption?: string;
};

/** Clé stable panier / React : produit + taille (+ texte perso si besoin). */
export function cartLineKey(
  item: Pick<StoredCartItem, "product" | "size" | "personalization" | "selectedOption">,
): string {
  const size = item.size.trim();
  const perso = item.personalization?.trim();
  const opt = item.selectedOption?.trim().toUpperCase();
  if (perso) return `${item.product.id}-${size}-${perso}`;
  return opt ? `${item.product.id}-${size}-${opt}` : `${item.product.id}-${size}`;
}

export type CheckoutConfirmation = {
  orderId: string;
  payerName: string;
  email: string;
  total: number;
  items: string[];
  shippingName: string;
  shippingAddress: string;
};

export function cartUnitPrice(item: StoredCartItem): number {
  return item.product.price + (item.personalization ? PERSONALIZATION_SURCHARGE_EUR : 0);
}

/** Produit sérialisable en sessionStorage (tolère champs CRM null / URLs longues). */
export function normalizeShopProductForCart(product: ShopProduct): ShopProduct {
  const id = typeof product.id === "number" && Number.isFinite(product.id) ? product.id : 0;
  const price =
    typeof product.price === "number" && Number.isFinite(product.price) ? product.price : 0;
  return {
    ...product,
    id,
    name: String(product.name ?? "").trim().slice(0, CART_PRODUCT_NAME_MAX),
    variant: String(product.variant ?? "").slice(0, CART_PRODUCT_VARIANT_MAX),
    price,
    image: String(product.image ?? "").slice(0, CART_PRODUCT_IMAGE_MAX),
    description: String(product.description ?? "").slice(0, CART_PRODUCT_DESCRIPTION_MAX),
    category: String(product.category ?? "").trim().slice(0, CART_PRODUCT_CATEGORY_MAX),
  };
}

function normalizeStoredCartItem(raw: unknown): StoredCartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  if (!item.product || typeof item.product !== "object") return null;
  const product = normalizeShopProductForCart(item.product as ShopProduct);
  if (!isShopProduct(product)) return null;

  const size = typeof item.size === "string" ? item.size.trim() : "";
  if (!size || size.length > 12) return null;

  const qty = typeof item.qty === "number" ? item.qty : Number(item.qty);
  if (!Number.isInteger(qty) || qty <= 0 || qty > 99) return null;

  let personalization: string | undefined;
  if (item.personalization !== undefined) {
    if (typeof item.personalization !== "string") return null;
    const perso = item.personalization.trim();
    if (!perso || perso.length > STORED_CART_PERSONALIZATION_MAX) return null;
    personalization = perso;
  }

  let selectedOption: string | undefined;
  if (item.selectedOption !== undefined) {
    if (typeof item.selectedOption !== "string") return null;
    const opt = item.selectedOption.trim();
    if (!opt || opt.length > 32) return null;
    selectedOption = opt;
  }

  return { product, size, qty, ...(personalization ? { personalization } : {}), ...(selectedOption ? { selectedOption } : {}) };
}

function isShopProduct(value: unknown): value is ShopProduct {
  if (!value || typeof value !== "object") return false;
  const product = value as Record<string, unknown>;
  return (
    typeof product.id === "number" &&
    Number.isFinite(product.id) &&
    typeof product.name === "string" &&
    product.name.trim().length > 0 &&
    product.name.length <= 120 &&
    typeof product.variant === "string" &&
    product.variant.length <= 120 &&
    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    product.price >= 0 &&
    product.price < 100000 &&
    typeof product.image === "string" &&
    product.image.length <= CART_PRODUCT_IMAGE_MAX &&
    typeof product.description === "string" &&
    product.description.length <= 800 &&
    typeof product.category === "string" &&
    product.category.length <= 40
  );
}

function normalizeStoredCart(cart: readonly StoredCartItem[]): StoredCartItem[] {
  return cart
    .map((line) =>
      normalizeStoredCartItem({
        ...line,
        product: normalizeShopProductForCart(line.product),
      }),
    )
    .filter((line): line is StoredCartItem => line !== null)
    .slice(0, 50);
}

function readCartPayloadFromStorage(getItem: (key: string) => string | null): StoredCartItem[] {
  try {
    const raw = getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 50) return [];
    const normalized = parsed
      .map((entry) => normalizeStoredCartItem(entry))
      .filter((line): line is StoredCartItem => line !== null);
    return normalized.length > 0 ? normalized : [];
  } catch {
    return [];
  }
}

function writeCartPayloadToStorage(
  setItem: (key: string, value: string) => void,
  removeItem: (key: string) => void,
  cart: StoredCartItem[],
): void {
  const normalized = normalizeStoredCart(cart);
  if (normalized.length === 0) {
    removeItem(CART_KEY);
    return;
  }
  setItem(CART_KEY, JSON.stringify(normalized));
}

export function readStoredCart(): StoredCartItem[] {
  try {
    const fromSession = readCartPayloadFromStorage((key) => sessionStorage.getItem(key));
    if (fromSession.length > 0) return fromSession;
    const fromLocal = readCartPayloadFromStorage((key) => localStorage.getItem(key));
    if (fromLocal.length > 0) {
      writeCartPayloadToStorage(
        (key, value) => sessionStorage.setItem(key, value),
        (key) => sessionStorage.removeItem(key),
        fromLocal,
      );
    }
    return fromLocal;
  } catch {
    return [];
  }
}

export function writeStoredCart(cart: StoredCartItem[]): void {
  try {
    writeCartPayloadToStorage(
      (key, value) => sessionStorage.setItem(key, value),
      (key) => sessionStorage.removeItem(key),
      cart,
    );
    writeCartPayloadToStorage(
      (key, value) => localStorage.setItem(key, value),
      (key) => localStorage.removeItem(key),
      cart,
    );
  } catch {
    // navigation privée : le panier reste en mémoire React
  }
}

function isConfirmation(value: unknown): value is CheckoutConfirmation {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.orderId === "string" &&
    typeof record.payerName === "string" &&
    typeof record.email === "string" &&
    typeof record.total === "number" &&
    Number.isFinite(record.total) &&
    Array.isArray(record.items) &&
    record.items.every((item) => typeof item === "string") &&
    typeof record.shippingName === "string" &&
    typeof record.shippingAddress === "string"
  );
}

export function saveCheckoutConfirmation(confirmation: CheckoutConfirmation): void {
  try {
    sessionStorage.setItem(CONFIRMATION_KEY, JSON.stringify(confirmation));
  } catch {
    // la page de paiement affiche déjà la confirmation
  }
}

export function savePendingCheckoutOrder(orderId: string): void {
  try {
    sessionStorage.setItem(PENDING_ORDER_KEY, orderId);
  } catch {
    // navigation privée
  }
}

export function readPendingCheckoutOrder(): string | null {
  try {
    const raw = sessionStorage.getItem(PENDING_ORDER_KEY);
    if (!raw || raw.length > 64) return null;
    return raw;
  } catch {
    return null;
  }
}

export function clearPendingCheckoutOrder(): void {
  try {
    sessionStorage.removeItem(PENDING_ORDER_KEY);
  } catch {
    // ignore
  }
}

export function consumeCheckoutConfirmation(): CheckoutConfirmation | null {
  try {
    const raw = sessionStorage.getItem(CONFIRMATION_KEY);
    sessionStorage.removeItem(CONFIRMATION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isConfirmation(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
