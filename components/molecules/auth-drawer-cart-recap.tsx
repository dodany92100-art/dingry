"use client";

import { cldOpt } from "@/components/molecules/product-card";
import { storefrontProductSubtitle, storefrontProductTitle } from "@/lib/dingry-product-display";
import type { ShopProduct } from "@/lib/catalog";
import { cartLineKey, lineUnitPrice, storefrontPersonalizationLabel, type CartLine } from "@/lib/shop-view";
import { useTranslation } from "@/hooks/use-translation";

type AuthDrawerCartRecapProps = {
  items: CartLine[];
  count: number;
  total: number;
  catalogProducts?: readonly ShopProduct[];
  checkoutDisabled?: boolean;
  onGuestCheckout: () => void;
};

export function AuthDrawerCartRecap({
  items,
  count,
  total,
  catalogProducts,
  checkoutDisabled,
  onGuestCheckout,
}: AuthDrawerCartRecapProps) {
  const { t } = useTranslation();

  return (
    <section className="dingry-auth-drawer-cart mb-6" aria-labelledby="dingry-auth-cart-title">
      <h3 id="dingry-auth-cart-title" className="text-xs font-normal normal-case text-black/60">
        {t("cart.drawer.title")} · {count} ·{" "}
        <span className="tabular-nums text-black">{total} €</span> {t("common.ttc")}
      </h3>
      <ul className="mt-3 max-h-[min(14rem,32vh)] space-y-2 overflow-y-auto overscroll-contain pr-0.5">
        {items.map((item) => {
          const colorLine = storefrontProductSubtitle(item.product, catalogProducts);
          return (
            <li
              key={cartLineKey(item)}
              className="flex gap-3 rounded-xl border border-black/10 bg-black/[0.02] p-3"
            >
              <div className="flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden bg-black/[0.04]">
                <img
                  src={cldOpt(item.product.image, 200)}
                  alt=""
                  className="max-h-full max-w-full object-contain"
                  decoding="async"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-normal text-black">
                  {storefrontProductTitle(item.product, catalogProducts)}
                </p>
                {colorLine ? (
                  <p className="mt-0.5 truncate text-[10px] font-normal text-black/55">{colorLine}</p>
                ) : null}
                {item.personalization ? (
                  <p className="mt-0.5 text-[10px] font-normal text-black/65">
                    {storefrontPersonalizationLabel(item.personalization)}
                  </p>
                ) : null}
                <p className="mt-1 text-[10px] font-normal text-black/55">
                  {t("cart.drawer.size")} {item.size} · ×{item.qty}
                </p>
                <p className="mt-0.5 text-xs font-normal tabular-nums text-black">
                  {lineUnitPrice(item) * item.qty} €
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={onGuestCheckout}
        disabled={checkoutDisabled}
        className="mt-4 w-full rounded-full bg-[#161616] py-3.5 text-sm font-normal normal-case text-white transition-opacity hover:bg-[#161616]/90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t("cart.checkoutCta")}
      </button>
      <p className="mt-3 text-center text-[11px] font-normal normal-case text-black/45">
        {t("auth.drawer.loginOptional")}
      </p>
    </section>
  );
}