"use client";

import { memo } from "react";
import { DingryProductImage } from "@/components/atoms/dingry-product-image";
import type { ShopProduct } from "@/lib/catalog";
import { colorSwatchPdpStyle } from "@/lib/storefront/color-swatch-chip";
import { pdpColorVariantChoices, swatchLuminanceForColorLabel } from "@/lib/storefront/pdp-color-swatches";
import type { SimilarProductCard } from "@/lib/storefront/similar-products";
import styles from "./product-color-variant-grid.module.css";

export type ProductColorRoundSwatch = {
  key: string;
  label: string;
  isActive: boolean;
  /** Teinte(s) pour `colorSwatchPdpStyle` (optionnel). */
  styleHint?: string;
};

type ProductColorVariantGridProps = {
  variants?: SimilarProductCard[];
  onPickVariant?: (product: ShopProduct) => void;
  roundSwatches?: ProductColorRoundSwatch[];
  onPickRoundSwatch?: (key: string) => void;
  showLabel?: boolean;
  /** PDP premium : pastilles rondes, libellé masqué sous la vignette. */
  presentation?: "default" | "pdp";
};

function sortRoundSwatches(items: ProductColorRoundSwatch[]): ProductColorRoundSwatch[] {
  return [...items].sort(
    (a, b) => swatchLuminanceForColorLabel(b.label) - swatchLuminanceForColorLabel(a.label),
  );
}

function ProductColorVariantGridInner({
  variants = [],
  onPickVariant,
  roundSwatches,
  onPickRoundSwatch,
  showLabel = true,
  presentation = "default",
}: ProductColorVariantGridProps) {
  const pdp = presentation === "pdp";
  const roundMode = pdp && roundSwatches && roundSwatches.length > 0;

  if (roundMode) {
    const sorted = sortRoundSwatches(roundSwatches);
    if (sorted.length <= 1) return null;
    return (
      <div className={`${styles.root} ${styles.rootPdp}`}>
        {showLabel ? <p className={`${styles.label} ${styles.labelPdp}`}>Couleur</p> : null}
        <div className={`${styles.grid} ${styles.gridPdp}`} role="listbox" aria-label="Couleurs disponibles">
          {sorted.map((item) => {
            const pdpSwatchStyle = colorSwatchPdpStyle(item.styleHint ?? item.label);
            return (
              <button
                key={item.key}
                type="button"
                role="option"
                aria-selected={item.isActive}
                onClick={() => onPickRoundSwatch?.(item.key)}
                onPointerDown={(event) => {
                  if (event.pointerType !== "touch") return;
                  event.preventDefault();
                  onPickRoundSwatch?.(item.key);
                }}
                className={`${styles.card} ${styles.cardPdp} ${item.isActive ? styles.cardPdpActive : ""}`}
                title={item.label}
                aria-label={item.label}
              >
                <span
                  className={`${styles.swatchPdp} ${item.isActive ? styles.swatchPdpSelected : ""}`}
                  style={pdpSwatchStyle}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const items = pdp ? pdpColorVariantChoices(variants) : variants;
  if (items.length <= 0 || (!pdp && variants.length <= 1)) return null;
  if (!onPickVariant) return null;

  return (
    <div className={`${styles.root} ${pdp ? styles.rootPdp : ""}`}>
      {showLabel ? <p className={`${styles.label} ${pdp ? styles.labelPdp : ""}`}>Couleur</p> : null}
      <div
        className={`${styles.grid} ${pdp ? styles.gridPdp : ""}`}
        role="listbox"
        aria-label="Couleurs disponibles"
      >
        {items.map((item) => {
          const disabled = pdp
            ? false
            : item.comingSoon && !item.isActive;
          const pdpSwatchStyle = pdp ? colorSwatchPdpStyle(item.label) : null;
          return (
            <button
              key={item.product.id}
              type="button"
              role="option"
              aria-selected={item.isActive}
              disabled={disabled}
              onClick={() => onPickVariant(item.product)}
              onPointerDown={(event) => {
                if (!pdp || event.pointerType !== "touch") return;
                event.preventDefault();
                onPickVariant(item.product);
              }}
              className={`${styles.card} ${pdp ? styles.cardPdp : ""} ${pdp && item.isActive ? styles.cardPdpActive : ""} ${!pdp && item.isActive ? styles.cardActive : ""} ${disabled ? styles.cardDisabled : ""}`}
              title={item.label}
              aria-label={item.label}
            >
              {pdp ? (
                <span
                  className={`${styles.swatchPdp} ${item.isActive ? styles.swatchPdpSelected : ""}`}
                  style={pdpSwatchStyle ?? undefined}
                  aria-hidden
                />
              ) : (
                <>
                  <DingryProductImage
                    src={item.product.image}
                    alt={item.label}
                    width={80}
                    height={80}
                    deliveryWidth={160}
                    className={styles.thumb}
                  />
                  <span className={styles.caption}>
                    {item.label}
                    {item.comingSoon ? " · bientôt" : ""}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const ProductColorVariantGrid = memo(ProductColorVariantGridInner);
