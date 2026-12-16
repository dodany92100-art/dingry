import { beforeEach, describe, expect, it, vi } from "vitest";
import { SEEDED_PRODUCTS } from "@/lib/admin/seed";
import { parsePaypalCents, quoteCheckout, VITRINE_ONLY, type CheckoutLine } from "@/lib/checkout-quote";
import { shippingFeeCents } from "@/lib/dingry-shipping-methods";
import { PRODUCTS } from "@/lib/shop-data";

const SHIP_LA_POSTE = shippingFeeCents("la_poste");

vi.mock("@/lib/admin/store", () => ({
  loadStoreReadOnly: vi.fn(),
}));

vi.mock("@/lib/stock", () => ({
  assertCheckoutStock: vi.fn(async () => ({ ok: true as const })),
  stockLinesFromCheckout: vi.fn((lines: CheckoutLine[]) => lines.map((l) => ({ productId: l.productId, qty: l.qty }))),
  StockCheckoutError: class StockCheckoutError extends Error {},
}));

vi.mock("@/lib/atelier-custom-server", () => ({
  loadPersonalizationProductIds: vi.fn(async () => [11, 21, 25, 27, 35, 29, 7, 24]),
}));

import { loadStoreReadOnly } from "@/lib/admin/store";

describe("parsePaypalCents", () => {
  it("accepte un ou deux décimales", () => {
    expect(parsePaypalCents("50.00")).toBe(5000);
    expect(parsePaypalCents("50.0")).toBe(5000);
    expect(parsePaypalCents("50")).toBe(5000);
  });
});

describe("quoteCheckout — prix CRM", () => {
  beforeEach(() => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) => ({ ...p })),
      orders: [],
      lookbook: [],
    });
  });

  it("applique des frais Mondial Relay inférieurs à La Poste", async () => {
    const laPoste = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }], {
      shippingMethod: "la_poste",
    });
    const relay = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }], {
      shippingMethod: "mondial_relay",
    });
    expect(laPoste?.shippingCents).toBeGreaterThan(relay?.shippingCents ?? 0);
    expect(laPoste!.totalCents - relay!.totalCents).toBe(
      shippingFeeCents("la_poste") - shippingFeeCents("mondial_relay"),
    );
  });

  it("utilise le prix admin pour un id seed (39 crewneck)", async () => {
    const seed = SEEDED_PRODUCTS.find((p) => p.id === "39");
    expect(seed?.price).toBe(50);
    const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
    expect(quote?.totalCents).toBe(5000 + SHIP_LA_POSTE);
    expect(quote?.merchandiseCents).toBe(5000);
  });

  it("masque une fiche CRM brouillon : pas de repli PRODUCTS au checkout", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) =>
        p.id === "39"
          ? { ...p, publishStatus: "draft" as const, price: 1, sizes: ["TU"] }
          : { ...p },
      ),
      orders: [],
      lookbook: [],
    });
    const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
    expect(quote).toBeNull();
  });

  it("accepte un prix CRM à 1 € (pas de plancher au-delà de > 0)", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) => (p.id === "39" ? { ...p, price: 1 } : { ...p })),
      orders: [],
      lookbook: [],
    });
    const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
    expect(quote?.totalCents).toBe(100 + SHIP_LA_POSTE);
  });

  it("prend en compte une modification CRM simulée", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) =>
        p.id === "39" ? { ...p, price: 179, sku: "DINGRY-S03-BIS" } : { ...p },
      ),
      orders: [],
      lookbook: [],
    });
    const quote = await quoteCheckout([{ productId: 39, size: "L", qty: 2 }]);
    expect(quote?.totalCents).toBe(35800 + SHIP_LA_POSTE);
  });

  it("retombe sur PRODUCTS (vitrine) si la fiche CRM est absente", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: [],
      orders: [],
      lookbook: [],
    });
    const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
    expect(quote?.totalCents).toBe(5000 + SHIP_LA_POSTE);
    expect(quote?.merchandiseCents).toBe(5000);
  });

  it("refuse une référence retirée du catalogue (tombstone)", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) => ({ ...p })),
      orders: [],
      lookbook: [],
      removedCatalogIds: ["39"],
    });
    const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
    expect(quote).toBeNull();
  });

  it("retombe sur VITRINE_ONLY si ni le verso ni le recto ne sont dans le CRM", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: [],
      orders: [],
      lookbook: [],
    });
    expect(VITRINE_ONLY[8]?.price).toBe(80);
    const quote = await quoteCheckout([{ productId: 8, size: "M", qty: 1 }]);
    expect(quote?.totalCents).toBe(8000 + SHIP_LA_POSTE);
  });

  it("accepte une taille vitrine si la fiche CRM a sizes: []", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) => (p.id === "39" ? { ...p, sizes: [] } : { ...p })),
      orders: [],
      lookbook: [],
    });
    const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
    expect(quote?.totalCents).toBe(5000 + SHIP_LA_POSTE);
    expect(quote?.merchandiseCents).toBe(5000);
  });

  it("avec DINGRY_CRM_SOURCE=1 : refuse un id vitrine sans fiche CRM", async () => {
    vi.stubEnv("DINGRY_CRM_SOURCE", "1");
    try {
      vi.mocked(loadStoreReadOnly).mockResolvedValue({
        version: 4,
        products: [],
        orders: [],
        lookbook: [],
      });
      const quote = await quoteCheckout([{ productId: 39, size: "M", qty: 1 }]);
      expect(quote).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("facture le prix CRM du recto pour un verso sans fiche (id 8 → 6)", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: SEEDED_PRODUCTS.map((p) =>
        p.id === "6" ? { ...p, price: 205 } : { ...p },
      ),
      orders: [],
      lookbook: [],
    });
    const quote = await quoteCheckout([{ productId: 8, size: "M", qty: 1 }]);
    expect(quote?.totalCents).toBe(20500 + SHIP_LA_POSTE);
  });
});

describe("alignement CRM / vitrine fallback", () => {
  it("les ids VITRINE_ONLY ne sont pas des fiches seed (prix codés en dur côté checkout)", () => {
    const seededIds = new Set(SEEDED_PRODUCTS.map((p) => Number(p.id)));
    for (const id of Object.keys(VITRINE_ONLY).map(Number)) {
      expect(seededIds.has(id), `id ${id} devrait rester vitrine-only ou être ajouté au CRM`).toBe(false);
    }
  });

  it("devis vitrine-only pour chaque id (taille M)", async () => {
    vi.mocked(loadStoreReadOnly).mockResolvedValue({
      version: 4,
      products: [],
      orders: [],
      lookbook: [],
    });
    for (const id of Object.keys(VITRINE_ONLY).map(Number)) {
      const quote = await quoteCheckout([{ productId: id, size: "M", qty: 1 }]);
      const shop = PRODUCTS.find((product) => product.id === id);
      const expectedEur = shop?.price ?? VITRINE_ONLY[id]?.price;
      expect(quote?.totalCents).toBe(Math.round((expectedEur ?? 0) * 100) + SHIP_LA_POSTE);
    }
  });
});
