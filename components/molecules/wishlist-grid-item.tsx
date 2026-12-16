"use client";

import { memo, useCallback } from "react";
import { Trash2 } from "lucide-react";
import type { ProductFlipSide } from "@/components/molecules/product-image-flip";
import { ProductCard } from "@/components/molecules/product-card";
import { isShopProductInStock, type ShopProduct } from "@/lib/catalog";
import { catalogRectoId, storefrontProductSubtitle, storefrontProductTitle } from "@/lib/dingry-product-display";
import { useTranslation } from "@/hooks/use-translation";
import { prefetchShopProductMedia } from "@/lib/shop-prefetch";

type WishlistGridItemProps = {
  product: ShopProduct;
  catalog: readonly ShopProduct[];
  onOpenProduct: (product: ShopProduct, side: ProductFlipSide) => void;
  onToggleWishlist: (rectoId: number) => void;
};

function WishlistGridItemInner({
  product,
  catalog,
  onOpenProduct,
  onToggleWishlist,
}: WishlistGridItemProps) {
  const { t } = useTranslation();
  const rectoId = catalogRectoId(product.id);
  const productTitle = storefrontProductTitle(product, catalog);
  const outOfStock = !isShopProductInStock(product);

  const openRecto = useCallback(() => onOpenProduct(product, "recto"), [onOpenProduct, product]);
  const onPrefetch = useCallback(
    () => prefetchShopProductMedia(product.image, product.imageBack),
    [product.image, product.imageBack],
  );

  return (
    <article className="flex min-w-0 flex-col gap-3">
      <ProductCard
        className="h-full"
        productId={product.id}
        name={productTitle}
        variant={storefrontProductSubtitle(product, catalog)}
        image={product.image}
        price={product.price}
        soldOut={outOfStock}
        onPrefetch={onPrefetch}
        onClick={openRecto}
        showPrice
        priceBesideTitle
      />
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => onToggleWishlist(rectoId)}
          aria-label={t("wishlist.removeItem", { name: productTitle })}
          className="dingry-wishlist-remove-btn flex w-full items-center justify-center border py-2 transition-colors"
          title={t("wishlist.removeCta")}
        >
          <Trash2 size={15} strokeWidth={1.25} aria-hidden />
        </button>
      </div>
    </article>
  );
}

export const WishlistGridItem = memo(WishlistGridItemInner);
