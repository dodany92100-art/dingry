import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERSONALIZATION_SURCHARGE_EUR, readStoredCart, writeStoredCart } from "@/lib/checkout-draft";
import type { ShopProduct } from "@/lib/catalog";

function stubWebStorage() {
  const session = new Map<string, string>();
  const local = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => session.get(key) ?? null,
    setItem: (key: string, value: string) => {
      session.set(key, value);
    },
    removeItem: (key: string) => {
      session.delete(key);
    },
    clear: () => {
      session.clear();
    },
  });
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => local.get(key) ?? null,
    setItem: (key: string, value: string) => {
      local.set(key, value);
    },
    removeItem: (key: string) => {
      local.delete(key);
    },
    clear: () => {
      local.clear();
    },
  });
  return { session, local };
}

beforeEach(() => {
  stubWebStorage();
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

  it("relit le panier depuis localStorage si sessionStorage est vide", () => {
    writeStoredCart([{ product: tee, size: "M", qty: 1 }]);
    sessionStorage.removeItem("dingry-cart");
    expect(sessionStorage.getItem("dingry-cart")).toBeNull();
    expect(localStorage.getItem("dingry-cart")).not.toBeNull();
    const loaded = readStoredCart();
    expect(loaded).toHaveLength(1);
    expect(sessionStorage.getItem("dingry-cart")).not.toBeNull();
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