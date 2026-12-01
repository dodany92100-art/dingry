"use client";

import { useCallback } from "react";
import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";
import type { CatalogBrandFilter } from "@/lib/catalog-brand";
import type { Brand } from "@/lib/admin/types";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";

export type CatalogBrandLogoBandProps = {
  activeBrand: CatalogBrandFilter;
  onBrandSelect: (brand: Brand) => void;
  onBrandClear: () => void;
  className?: string;
};

const CARD_BASE =
  "dingry-catalog-brand-logo-card group dingry-interactive-luxe flex aspect-square w-full min-w-0 items-center justify-center rounded-none border border-[#bfa046]/55 bg-black p-4 transition duration-200 sm:p-5 md:p-6";

/** Bande logos marques — sous la barre catégories, avant la grille. */
export function CatalogBrandLogoBand({
  activeBrand,
  onBrandSelect,
  onBrandClear,
  className,
}: CatalogBrandLogoBandProps) {
  const { t } = useTranslation();

  const handleClick = useCallback(
    (brand: Brand) => {
      if (activeBrand === brand) {
        onBrandClear();
        return;
      }
      onBrandSelect(brand);
    },
    [activeBrand, onBrandClear, onBrandSelect],
  );

  return (
    <div
      className={cn(
        "dingry-catalog-brand-logo-band mb-5 w-full bg-black py-3 md:mb-6 md:py-4",
        className,
      )}
      role="group"
      aria-label={t("catalog.brandFiltersAria")}
    >
      <div className="grid w-full grid-cols-3 gap-2 sm:gap-2.5 md:gap-3">
        {CATALOG_BRAND_LOGO_BAND.map((item) => {
          const active = activeBrand === item.brand;
          return (
            <button
              key={item.brand}
              type="button"
              onClick={() => handleClick(item.brand)}
              aria-pressed={active}
              aria-label={item.label}
              className={cn(
                CARD_BASE,
                active
                  ? "border-[#e8d6a0] bg-black shadow-[0_0_0_1px_rgb(232_214_160/0.45),0_0_20px_rgb(201_169_98/0.12)]"
                  : "hover:border-[#d4bc6a] hover:bg-black",
              )}
            >
              <span className="flex size-full items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt=""
                  decoding="async"
                  draggable={false}
                  className={cn(
                    "dingry-catalog-logo object-contain object-center",
                    item.logoClassName,
                    active ? "opacity-100" : "opacity-90 group-hover:opacity-100",
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}