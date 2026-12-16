import { describe, expect, it } from "vitest";
import {
  DINGRY_SHIPPING_FEE_CENTS,
  parseDingryShippingMethod,
  shippingFeeCents,
  shippingMethodFromBody,
} from "@/lib/dingry-shipping-methods";

describe("dingry-shipping-methods", () => {
  it("applique des frais distincts La Poste / Mondial Relay", () => {
    expect(shippingFeeCents("la_poste")).toBe(DINGRY_SHIPPING_FEE_CENTS.la_poste);
    expect(shippingFeeCents("mondial_relay")).toBe(DINGRY_SHIPPING_FEE_CENTS.mondial_relay);
  });

  it("lit le mode depuis le body checkout", () => {
    expect(shippingMethodFromBody({ shippingMethod: "mondial_relay" })).toBe("mondial_relay");
    expect(shippingMethodFromBody({ shippingMethod: "invalid" })).toBe("la_poste");
  });

  it("parse les valeurs inconnues vers La Poste", () => {
    expect(parseDingryShippingMethod(null)).toBe("la_poste");
  });
});