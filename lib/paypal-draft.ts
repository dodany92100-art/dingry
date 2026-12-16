import { normalizeCustomerPhone } from "@/lib/checkout-phone";
import { checkoutDigest, parseCheckoutLines, type CheckoutLine, type CheckoutQuote } from "@/lib/checkout-quote";
import {
  DEFAULT_DINGRY_SHIPPING_METHOD,
  parseDingryShippingMethod,
  shippingFeeCents,
  type DingryShippingMethod,
} from "@/lib/dingry-shipping-methods";
import { getSharedRedis } from "@/lib/ratelimit";

/** Doit couvrir les réessais webhook PayPal (plusieurs jours). */
export const DRAFT_TTL_SECONDS = 60 * 60 * 24 * 30;

export type PayPalDraft = {
  lines: CheckoutLine[];
  totalCents: number;
  currency: "EUR";
  items: string[];
  digest: string;
  shippingMethod: DingryShippingMethod;
  shippingCents: number;
  merchandiseCents: number;
  customerPhone?: string;
};

function draftKey(orderId: string): string {
  return `dingry:paypal-draft:${orderId}`;
}

function parseDraft(value: unknown): PayPalDraft | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const lines = parseCheckoutLines({ lines: record.lines });
  if (!lines || record.currency !== "EUR") return null;
  if (typeof record.totalCents !== "number" || !Number.isInteger(record.totalCents)) return null;
  if (record.totalCents <= 0 || record.totalCents >= 10_000_000) return null;
  if (typeof record.digest !== "string" || !/^[a-f0-9]{64}$/.test(record.digest)) return null;
  const shippingMethod = parseDingryShippingMethod(record.shippingMethod ?? DEFAULT_DINGRY_SHIPPING_METHOD);
  if (checkoutDigest(lines, shippingMethod) !== record.digest) return null;
  if (!Array.isArray(record.items) || record.items.length !== lines.length) return null;

  const items: string[] = [];
  for (const item of record.items) {
    if (typeof item !== "string" || item.length === 0 || item.length > 180) return null;
    items.push(item);
  }

  let customerPhone: string | undefined;
  if (record.customerPhone !== undefined) {
    const phone = normalizeCustomerPhone(record.customerPhone);
    if (!phone) return null;
    customerPhone = phone;
  }

  const shippingCents =
    typeof record.shippingCents === "number" && Number.isInteger(record.shippingCents)
      ? record.shippingCents
      : shippingFeeCents(shippingMethod);
  const merchandiseCents =
    typeof record.merchandiseCents === "number" && Number.isInteger(record.merchandiseCents)
      ? record.merchandiseCents
      : record.totalCents - shippingCents;
  if (merchandiseCents <= 0 || merchandiseCents + shippingCents !== record.totalCents) return null;

  return {
    lines,
    totalCents: record.totalCents,
    currency: "EUR",
    items,
    digest: record.digest,
    shippingMethod,
    shippingCents,
    merchandiseCents,
    ...(customerPhone ? { customerPhone } : {}),
  };
}

export function quoteFromDraft(draft: PayPalDraft): CheckoutQuote {
  return {
    lines: draft.lines,
    totalCents: draft.totalCents,
    currency: "EUR",
    items: draft.items,
    paypalItems: [],
    digest: draft.digest,
    shippingMethod: draft.shippingMethod,
    shippingCents: draft.shippingCents,
    merchandiseCents: draft.merchandiseCents,
    ...(draft.customerPhone ? { customerPhone: draft.customerPhone } : {}),
  };
}

export async function savePayPalDraft(orderId: string, quote: CheckoutQuote): Promise<boolean> {
  const client = getSharedRedis();
  if (!client) return false;
  const payload = JSON.stringify({
    lines: quote.lines,
    totalCents: quote.totalCents,
    currency: quote.currency,
    items: quote.items,
    digest: quote.digest,
    shippingMethod: quote.shippingMethod,
    shippingCents: quote.shippingCents,
    merchandiseCents: quote.merchandiseCents,
    ...(quote.customerPhone ? { customerPhone: quote.customerPhone } : {}),
  });
  try {
    const result = await client.set(draftKey(orderId), payload, { nx: true, ex: DRAFT_TTL_SECONDS });
    return result === "OK";
  } catch (error) {
    console.error("[paypal-draft] Redis", error instanceof Error ? error.name : "erreur");
    return false;
  }
}

export async function loadPayPalDraft(orderId: string): Promise<PayPalDraft | "missing" | "invalid" | "unavailable"> {
  const client = getSharedRedis();
  if (!client) return "unavailable";
  let raw: unknown;
  try {
    raw = await client.get<unknown>(draftKey(orderId));
  } catch (error) {
    console.error("[paypal-draft] Redis", error instanceof Error ? error.name : "erreur");
    return "unavailable";
  }
  if (raw === null || raw === undefined) return "missing";
  try {
    const value = typeof raw === "string" ? (JSON.parse(raw) as unknown) : raw;
    return parseDraft(value) ?? "invalid";
  } catch {
    return "invalid";
  }
}
