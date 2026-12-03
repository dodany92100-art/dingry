"use client";

import { AnimatedTabs } from "@/components/atoms/ui/animated-tabs";
import {
  CATALOG_BAR_TABS,
  CATALOG_FILTER_ALL_BRANDS,
  CATALOG_MENU_TAB_CUSTOM,
  type CatalogFilter,
} from "@/lib/shop-catalog";
import type { ShopProduct } from "@/lib/catalog";
import { useTranslation } from "@/hooks/use-translation";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";
import { AdminStorefrontCopyTrigger } from "@/components/molecules/shop/admin-storefront-copy-panel";

export type CatalogTabValue = CatalogFilter | typeof CATALOG_MENU_TAB_CUSTOM;

type CatalogFilterBarProps = {
  value: CatalogTabValue;
  onChange: (tab: string) => void;
  products: readonly ShopProduct[];
};

export function CatalogFilterBar({ value, onChange, products: _products }: CatalogFilterBarProps) {
  const { t, catalogTabLabel } = useTranslation();
  const { catalogTabLabel: resolveCatalogTab } = useShopStorefrontCopy();
  const categoryTabs = CATALOG_BAR_TABS;
  const categoryValue: CatalogFilter =
    value === CATALOG_MENU_TAB_CUSTOM || value === CATALOG_FILTER_ALL_BRANDS ? "all" : value;

  return (
    <div className="dingry-catalog-bar dingry-catalog-bar--vitrine dingry-catalog-bar--mobile-bleed -mt-px mb-4 w-full border-b border-white/15 bg-black py-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] md:mb-6 md:py-3">
      <div className="relative min-w-0">
        <AdminStorefrontCopyTrigger mode="catalog" className="absolute right-0 top-1/2 z-30 -translate-y-1/2 md:right-1" />
      <AnimatedTabs
        className="dingry-catalog-tabs-scroll"
        tabs={[...categoryTabs]}
        value={categoryValue}
        onValueChange={onChange}
        layoutId="dingry-catalog-tabs"
        aria-label={t("catalog.filtersAria")}
        variant="underline"
        scrollActiveIntoView={false}
        labelForTab={(tab) => resolveCatalogTab(tab, catalogTabLabel)}
      />
      </div>
    </div>
  );
}
