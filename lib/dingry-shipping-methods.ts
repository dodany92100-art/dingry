/** Modes de livraison proposés au checkout (France métropolitaine par défaut). */
export type DingryShippingMethod = "la_poste" | "mondial_relay";

export const DEFAULT_DINGRY_SHIPPING_METHOD: DingryShippingMethod = "la_poste";

const CART_SHIPPING_METHOD_KEY = "dingry-shipping-method";

/** Frais TTC indicatifs (centimes) — modifiables ici ou via évolution CRM. */
export const DINGRY_SHIPPING_FEE_CENTS: Record<DingryShippingMethod, number> = {
  la_poste: 690,
  mondial_relay: 490,
};

export function isDingryShippingMethod(value: unknown): value is DingryShippingMethod {
  return value === "la_poste" || value === "mondial_relay";
}

export function parseDingryShippingMethod(value: unknown): DingryShippingMethod {
  return isDingryShippingMethod(value) ? value : DEFAULT_DINGRY_SHIPPING_METHOD;
}

export function shippingFeeCents(method: DingryShippingMethod): number {
  return DINGRY_SHIPPING_FEE_CENTS[method];
}

export function shippingMethodCartLabel(method: DingryShippingMethod): string {
  if (method === "mondial_relay") return "Mondial Relay — point relais";
  return "La Poste — livraison à domicile";
}

export function shippingMethodOrderLabel(method: DingryShippingMethod): string {
  return `Livraison — ${shippingMethodCartLabel(method)}`;
}

export function shippingMethodFromBody(body: unknown): DingryShippingMethod {
  if (!body || typeof body !== "object") return DEFAULT_DINGRY_SHIPPING_METHOD;
  return parseDingryShippingMethod((body as { shippingMethod?: unknown }).shippingMethod);
}

export function readStoredShippingMethod(): DingryShippingMethod {
  if (typeof sessionStorage === "undefined") return DEFAULT_DINGRY_SHIPPING_METHOD;
  try {
    const raw = sessionStorage.getItem(CART_SHIPPING_METHOD_KEY);
    return parseDingryShippingMethod(raw);
  } catch {
    return DEFAULT_DINGRY_SHIPPING_METHOD;
  }
}

export function writeStoredShippingMethod(method: DingryShippingMethod): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(CART_SHIPPING_METHOD_KEY, method);
  } catch {
    /* navigation privée */
  }
}