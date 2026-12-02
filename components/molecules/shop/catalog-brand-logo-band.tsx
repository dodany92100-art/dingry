"use client";

import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";
import type { CatalogBrandFilter } from "@/lib/catalog-brand";
import type { Brand } from "@/lib/admin/types";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";
import { CatalogBrandLogoCard } from "./catalog-brand-logo-card";
import { CatalogBrandLogoScaleAdmin } from "./catalog-brand-logo-scale-admin";
import { useCatalogBrandLogoScale } from "./hooks/use-catalog-brand-logo-scale";
import styles from "./catalog-brand-logo-band.module.css";

export type CatalogBrandLogoBandProps = {
  activeBrand: CatalogBrandFilter;
  onBrandSelect: (brand: Brand) => void;
  onBrandClear: () => void;
  className?: string;
  /** Vitrine hero RTS : même grille, sans clic. */
  interactive?: boolean;
  /** Marque mise en avant (bordure or) — défaut = activeBrand. */
  highlightBrand?: Brand | null;
  /** Session admin : curseur taille logos + enregistrement. */
  adminAdjust?: boolean;
};

export { CATALOG_BRAND_LOGO_CARD_CLASS } from "./catalog-brand-logo-band.constants";

/** Bande logos marques — sous la barre catégories, avant la grille. */
export function CatalogBrandLogoBand({
  activeBrand,
  onBrandSelect,
  onBrandClear,
  className,
  interactive = true,
  highlightBrand = null,
  adminAdjust = false,
}: CatalogBrandLogoBandProps) {
  const { t } = useTranslation();
  const { logoScales, updateBrandScale, saveScale, resetScale, saveStatus, dirty } =
    useCatalogBrandLogoScale(adminAdjust);

  const handleSelect = (brand: Brand) => {
    if (!interactive) return;
    if (activeBrand === brand) {
      onBrandClear();
      return;
    }
    onBrandSelect(brand);
  };

  return (
    <div
      className={cn(
        "dingry-catalog-brand-logo-band",
        styles.catalogBrandLogoBand,
        "relative mb-5 w-full py-3 md:mb-6 md:py-4",
        className,
      )}
      role="group"
      aria-label={t("catalog.brandFiltersAria")}
    >
      {adminAdjust ? (
        <CatalogBrandLogoScaleAdmin
          logoScales={logoScales}
          saveStatus={saveStatus}
          dirty={dirty}
          onScaleChange={updateBrandScale}
          onSave={saveScale}
          onReset={resetScale}
        />
      ) : null}

      <div className="grid w-full grid-cols-3 gap-2 sm:gap-2.5 md:gap-3">
        {CATALOG_BRAND_LOGO_BAND.map((item) => {
          const active = activeBrand === item.brand;
          const highlighted = (highlightBrand ?? activeBrand) === item.brand;

          return (
            <CatalogBrandLogoCard
              key={item.brand}
              item={item}
              scalePercent={logoScales[item.brand]}
              highlighted={highlighted}
              active={active}
              interactive={interactive}
              onSelect={() => handleSelect(item.brand)}
            />
          );
        })}
      </div>
    </div>
  );
}