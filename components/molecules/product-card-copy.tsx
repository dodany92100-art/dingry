"use client";

import { memo } from "react";
import { ProductCardPrice } from "@/components/atoms/product-card-price";

type ProductCardCopyProps = {
  name: string;
  variant: string;
  price: number;
  showPrice?: boolean;
  /** Favoris tiroir : prix aligné à droite du titre. */
  priceBesideTitle?: boolean;
};

function ProductCardCopyInner({
  name,
  variant,
  price,
  showPrice = true,
  priceBesideTitle = false,
}: ProductCardCopyProps) {
  const variantLine = variant.trim();
  const priceInFooter = showPrice && !priceBesideTitle;
  const showFooter = priceInFooter || variantLine.length > 0;

  return (
    <div className="dingry-product-card__info shrink-0 p-2 text-left">
      {priceBesideTitle && showPrice ? (
        <div className="flex items-start justify-between gap-1.5">
          <p className="dingry-product-ref dingry-product-ref--title min-w-0 flex-1 line-clamp-2">{name}</p>
          <ProductCardPrice amount={price} className="dingry-product-price--on-light pt-0.5" />
        </div>
      ) : (
        <p className="dingry-product-ref dingry-product-ref--title line-clamp-2">{name}</p>
      )}
      {showFooter ? (
        <div className="dingry-product-card__footer mt-1 flex items-center justify-between gap-2 pt-1 sm:mt-1.5 sm:pt-1.5">
          {variantLine ? (
            <span className="dingry-product-ref dingry-product-ref--variant min-w-0 flex-1 line-clamp-1">
              {variantLine}
            </span>
          ) : (
            <span className="min-w-0 flex-1" aria-hidden />
          )}
          {priceInFooter ? <ProductCardPrice amount={price} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export const ProductCardCopy = memo(ProductCardCopyInner);
