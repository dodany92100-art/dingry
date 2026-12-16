import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERSONALIZATION_SURCHARGE_EUR, readStoredCart, writeStoredCart } from "@/lib/checkout-draft";
import type { ShopProduct } from "@/lib/catalog";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  });
});

const tee: ShopProduct = {
  id: 24,
  name: "T-SHIRT SIGNATURE / WHITE",
  variant: "WHITE",
  price: 35,
  image: "/tee.jpg",
  description: "Coton",
  category: "T-shirts",
  sizes: ["S", "M", "L", "XL"],
};

describe("readStoredCart", () => {
  it("tolère un produit CRM avec description null", () => {
    const broken = {
      product: { ...tee, description: null },
      size: "M",
      qty: 1,
      personalization: "PARIS — T-shirt blanc #11 (recto)",
    };
    sessionStorage.setItem("dingry-cart", JSON.stringify([broken]));
    const loaded = readStoredCart();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.product.description).toBe("");
    writeStoredCart([]);
  });

  it("conserve une personnalisation CRM (ligne > 28 car.)", () => {
    const perso =
      "LYON — T-shirt blanc #11 (recto) · #000000 · 0.56rem".slice(0, 80);
    writeStoredCart([{ product: tee, size: "L", qty: 1, personalization: perso }]);
    const loaded = readStoredCart();
    expect(loaded).toHaveLength(1);
    const line = loaded[0];
    expect(line?.personalization).toBe(perso);
    expect(line ? line.product.price + PERSONALIZATION_SURCHARGE_EUR : 0).toBe(40);
    writeStoredCart([]);
  });
});