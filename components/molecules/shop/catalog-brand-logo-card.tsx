"use client";

import type { CSSProperties } from "react";
import type { CatalogBrandLogoBandItem } from "@/lib/catalog-brand-logos";
import { catalogBrandLogoCardStyle } from "@/lib/catalog-brand-logo-scale";
import { cn } from "@/lib/utils";
import { CATALOG_BRAND_LOGO_CARD_CLASS } from "./catalog-brand-logo-band.constants";
import styles from "./catalog-brand-logo-band.module.css";

export type CatalogBrandLogoCardProps = {
  item: CatalogBrandLogoBandItem;
  scalePercent: number;
  highlighted: boolean;
  active: boolean;
  interactive: boolean;
  onSelect?: () => void;
};

function CatalogBrandLogoMark({
  item,
  highlighted,
  interactive,
}: Pick<CatalogBrandLogoCardProps, "item" | "highlighted" | "interactive">) {
  return (
    <span className={styles.catalogBrandLogoMark}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.src}
        alt=""
        decoding="async"
        draggable={false}
        className={cn(
          "dingry-catalog-logo",
          styles.catalogBrandLogoImg,
          item.cutout ? styles.catalogBrandLogoImgCutout : null,
          item.brand === "ROCK THE STREET" ? styles.catalogBrandLogoImgRts : null,
          item.logoClassName,
          highlighted || !interactive ? "opacity-100" : "opacity-90 group-hover:opacity-100",
        )}
      />
    </span>
  );
}

export function CatalogBrandLogoCard({
  item,
  scalePercent,
  highlighted,
  active,
  interactive,
  onSelect,
}: CatalogBrandLogoCardProps) {
  const cardClass = cn(CATALOG_BRAND_LOGO_CARD_CLASS, styles.catalogBrandLogoCard);
  const cardStyle = catalogBrandLogoCardStyle(scalePercent) as CSSProperties;
  const activeProps = highlighted ? ({ "data-active": "true" } as const) : {};

  if (!interactive) {
    return (
      <div
        aria-hidden={!highlighted}
        className={cardClass}
        style={cardStyle}
        {...activeProps}
      >
        <CatalogBrandLogoMark item={item} highlighted={highlighted} interactive={interactive} />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={item.label}
      className={cardClass}
      style={cardStyle}
      {...activeProps}
    >
      <CatalogBrandLogoMark item={item} highlighted={highlighted} interactive={interactive} />
    </button>
  );
}