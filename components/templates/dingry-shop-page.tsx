"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { storefrontProductTitle } from "@/lib/dingry-product-display";
import { shopProductCanonicalPath, shopProductDocumentTitle } from "@/lib/seo/shop-product-seo";
import { LazyWhenVisible } from "@/components/molecules/lazy-when-visible";
import { BackgroundGradientAnimation } from "@/components/atoms/ui/background-gradient-animation";
import { CatalogSection } from "@/components/organisms/shop/catalog-section";
import {
  CATALOG_SCROLL_OFFSET_CLASS,
  DINGRY_SHOP_LOWER_BAND_CLASS,
  DINGRY_SHOP_SHELL_CLASS,
} from "@/components/organisms/shop/catalog-layout";
import { useCatalogFilter } from "@/components/organisms/shop/hooks/use-catalog-filter";
import { usePageScroll } from "@/components/organisms/shop/hooks/use-page-scroll";
import { useProductModal } from "@/components/organisms/shop/hooks/use-product-modal";
import { useShopCart } from "@/components/organisms/shop/hooks/use-shop-cart";
import { useShopCatalog } from "@/components/organisms/shop/hooks/use-shop-catalog";
import { useShopAtelierCustom } from "@/components/organisms/shop/hooks/use-shop-atelier-custom";
import { FlyAnimationProvider, useFlyAnimation } from "@/hooks/use-fly-animation";
import { useAdminSessionProbe } from "@/components/organisms/admin/hooks/use-admin-session";
import { ShopStorefrontCopyProvider } from "@/hooks/shop-storefront-copy-context";
import { useWishlist } from "@/hooks/use-wishlist";
import { useShopAuth } from "@/hooks/use-shop-auth";
import {
  PersonalizeModal,
  type PersonalizedLineInput,
} from "@/components/organisms/shop/personalize-modal";
import { ShopHero } from "@/components/organisms/shop/shop-hero";
import { ShopNav, type ShopNavMagnet } from "@/components/organisms/shop/shop-nav";
import { DingryI18nProvider } from "@/hooks/use-translation";
import { isShopProductInStock, type ShopProduct } from "@/lib/catalog";
import { filterByBrand, type CatalogBrandFilter } from "@/lib/catalog-brand";
import { brandPageVisibleProducts, filterBrandCatalogExcludingCollection } from "@/lib/filter-brand-catalog";
import { DINGRY_MADA_COLLECTION } from "@/lib/shop-brand-page-config";
import {
  CATALOG_FILTER_ALL_BRANDS,
  filterCatalogProducts,
  parseStorefrontCatalogFilter,
} from "@/lib/shop-catalog";
import { sortCatalogProducts } from "@/lib/catalog-sort";
import { DEFAULT_PRODUCT_BRAND } from "@/lib/admin/types";
import { buildFlipPairs, resolveSaleProduct, visibleCatalogProducts } from "@/lib/shop-view";
import {
  enabledAtelierModels,
  resolvePersonalizationShopProduct,
} from "@/lib/atelier-custom-config";
import { PERSONALIZABLE_PRODUCT_ID, PRODUCTS } from "@/lib/shop-data";
import { OAUTH_URL_QUERY_KEYS, hasSupabaseOAuthQuery, searchWithoutOAuthQuery } from "@/lib/auth/scrub-public-oauth-query";
import {
  buildRelativeUrl,
  consumeAuthCallbackNext,
  stashAuthCallbackNext,
} from "@/lib/alto-last-public-url";
import { shopBasePathFromPathname, shopHref } from "@/lib/shop-base-path";
import { bannerConfiguratorInitialLabel } from "@/lib/custom-city-banner";
import { toggleCatalogWishlistFavorite } from "@/lib/shop/catalog-wishlist-toggle";
import type { Brand } from "@/lib/admin/types";

const ProductModal = dynamic(
  () => import("@/components/organisms/shop/product-modal").then((m) => ({ default: m.ProductModal })),
  { ssr: false },
);

const CartDrawer = dynamic(
  () => import("@/components/organisms/shop/cart-drawer").then((m) => ({ default: m.CartDrawer })),
  { ssr: false },
);

const AuthModal = dynamic(
  () => import("@/components/auth/auth-modal").then((m) => ({ default: m.AuthModal })),
  { ssr: false },
);

const WishlistDrawer = dynamic(
  () => import("@/components/organisms/shop/wishlist-drawer").then((m) => ({ default: m.WishlistDrawer })),
  { ssr: false },
);

const PaymentToast = dynamic(
  () => import("@/components/organisms/shop/payment-toast").then((m) => ({ default: m.PaymentToast })),
  { ssr: false },
);

const prefetchLookbookStrip = () =>
  import("@/components/organisms/shop/lookbook-catalog-strip");

const prefetchAtelierCustomSection = () => import("@/components/organisms/shop/atelier-custom-section");

const prefetchHeritageSection = () => import("@/components/organisms/shop/heritage-section");

const prefetchBrandHeritageBanners = () => import("@/components/organisms/shop/brand-heritage-banners");

const prefetchShopFooter = () => import("@/components/organisms/shop-footer");

const LookbookCatalogStrip = dynamic(
  () =>
    prefetchLookbookStrip().then((m) => ({
      default: m.LookbookCatalogStrip,
    })),
  { ssr: false },
);

const AtelierCustomSection = dynamic(
  () =>
    prefetchAtelierCustomSection().then((m) => ({
      default: m.AtelierCustomSection,
    })),
  { ssr: false },
);

const HeritageSection = dynamic(
  () =>
    prefetchHeritageSection().then((m) => ({
      default: m.HeritageSection,
    })),
  { ssr: false },
);

const BrandHeritageBanners = dynamic(
  () =>
    prefetchBrandHeritageBanners().then((m) => ({
      default: m.BrandHeritageBanners,
    })),
  { ssr: false },
);

const ShopFooter = dynamic(
  () =>
    prefetchShopFooter().then((m) => ({
      default: m.ShopFooter,
    })),
  { ssr: false },
);

/** Boutique : orchestre hooks + organisms/shop. */
function DingryShopPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shopBasePath = shopBasePathFromPathname(pathname ?? "/");
  const { pageScrollRef, scrollToSection, restoreScrollPosition } = usePageScroll();

  const scrollToCatalogueWithNavMagnet = useCallback(() => {
    const at = Date.now();
    setNavMagnet({ section: "catalogue", at });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => scrollToSection("catalogue"));
    });
  }, [scrollToSection]);
  const { products, catalogState, retry } = useShopCatalog();
  const { config: atelierConfig } = useShopAtelierCustom({
    enabled: catalogState !== "loading",
  });
  const cart = useShopCart();
  const modal = useProductModal({ products, catalogState });
  const wishlist = useWishlist();
  const shopAuth = useShopAuth();
  const { authenticated: adminSession } = useAdminSessionProbe();
  const { launchFromElement } = useFlyAnimation();
  const { activeFilter, activeBrand, selectFilter, selectBrand } = useCatalogFilter(scrollToSection);
  const handleCatalogBrandChange = useCallback(
    (brand: Brand) => {
      if (activeFilter === CATALOG_FILTER_ALL_BRANDS) {
        selectFilter("all");
      }
      selectBrand(brand);
    },
    [activeFilter, selectBrand, selectFilter],
  );
  const handleCatalogBrandClear = useCallback(() => {
    selectBrand(null);
  }, [selectBrand]);
  const handleNavCatalogBrandChange = useCallback(
    (brand: CatalogBrandFilter) => {
      if (brand) handleCatalogBrandChange(brand);
      else selectBrand(null);
      scrollToSection("catalogue");
    },
    [handleCatalogBrandChange, scrollToSection, selectBrand],
  );
  const handleDiscoverBrandBanner = useCallback(
    (brand: Brand) => {
      handleCatalogBrandChange(brand);
      scrollToSection("catalogue");
    },
    [handleCatalogBrandChange, scrollToSection],
  );
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [navMagnet, setNavMagnet] = useState<ShopNavMagnet | undefined>(undefined);
  const [authReason, setAuthReason] = useState<string | undefined>();
  const openAuth = useCallback((reason?: string) => {
    setAuthReason(reason);
    setAuthOpen(true);
  }, []);

  useEffect(() => {
    if (!searchParams || !hasSupabaseOAuthQuery(searchParams)) return;
    const errorCode = searchParams.get("error_code");
    const cleanSearch = searchWithoutOAuthQuery(searchParams);
    const path = `${pathname ?? shopBasePath}${cleanSearch}`;

    if (searchParams.get("code")?.trim()) {
      const callback = new URL("/auth/callback", window.location.origin);
      for (const key of OAUTH_URL_QUERY_KEYS) {
        const value = searchParams.get(key);
        if (value) callback.searchParams.set(key, value);
      }
      if (!callback.searchParams.has("next")) {
        callback.searchParams.set("next", buildRelativeUrl(pathname ?? shopBasePath, cleanSearch));
      }
      router.replace(`${callback.pathname}${callback.search}`);
      return;
    }

    router.replace(path);
    if (errorCode === "flow_state_already_used") {
      openAuth("Lien de connexion déjà utilisé. Fermez les autres onglets Dingry, puis relancez Google une seule fois.");
      return;
    }
    if (searchParams.get("error")) {
      openAuth("La connexion n’a pas abouti. Réessayez.");
    }
  }, [openAuth, pathname, router, searchParams, shopBasePath]);

  const onToggleCatalogWishlist = useCallback(
    (productId: number) => {
      toggleCatalogWishlistFavorite(productId, {
        isFavorite: wishlist.isFavorite,
        toggleFavorite: wishlist.toggleFavorite,
      });
    },
    [wishlist],
  );

  const flipPairs = useMemo(() => buildFlipPairs(products), [products]);

  const effectiveBrand = useMemo((): CatalogBrandFilter => {
    if (activeFilter === CATALOG_FILTER_ALL_BRANDS) return activeBrand;
    return activeBrand ?? DEFAULT_PRODUCT_BRAND;
  }, [activeFilter, activeBrand]);

  const catalogGridProducts = useMemo(() => {
    const brandScope =
      activeFilter === CATALOG_FILTER_ALL_BRANDS ? null : effectiveBrand;
    if (activeFilter === CATALOG_FILTER_ALL_BRANDS) {
      return sortCatalogProducts(filterCatalogProducts(products, "all"), "featured");
    }
    if (activeFilter === "all") {
      const scoped = filterByBrand(products, brandScope);
      const narrowed =
        effectiveBrand === "DINGRY"
          ? filterBrandCatalogExcludingCollection(scoped, "DINGRY", DINGRY_MADA_COLLECTION)
          : scoped;
      return sortCatalogProducts(filterCatalogProducts(narrowed, "all"), "featured");
    }
    return visibleCatalogProducts(products, activeFilter, brandScope);
  }, [products, activeFilter, effectiveBrand]);

  const dingryMadaCatalogProducts = useMemo(() => {
    if (effectiveBrand !== "DINGRY" || activeFilter !== "all") return [];
    return brandPageVisibleProducts(products, "DINGRY", { collection: DINGRY_MADA_COLLECTION });
  }, [products, effectiveBrand, activeFilter]);

  const catalogFilterKey =
    activeFilter === CATALOG_FILTER_ALL_BRANDS
      ? "all-brands"
      : activeFilter === "all"
        ? "all"
        : activeFilter;
  const personalizationProduct = useMemo(
    () =>
      products.find((p) => p.id === PERSONALIZABLE_PRODUCT_ID) ??
      PRODUCTS.find((p) => p.id === PERSONALIZABLE_PRODUCT_ID),
    [products],
  );

  const tabValue = activeFilter;

  const handleTabChange = useCallback(
    (tab: string) => {
      const parsed = parseStorefrontCatalogFilter(tab);
      if (parsed === CATALOG_FILTER_ALL_BRANDS) {
        selectBrand(null);
        selectFilter(parsed);
        return;
      }
      if (parsed === "all" && activeBrand === null) {
        selectBrand(DEFAULT_PRODUCT_BRAND);
      }
      selectFilter(parsed);
    },
    [selectFilter, selectBrand, activeBrand],
  );

  useEffect(() => {
    if (searchParams.get("heritage") === "1") {
      router.replace(shopHref(shopBasePath, "/heritage"));
    }
  }, [router, searchParams, shopBasePath]);

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    if (!hash) return;
    const timer = window.setTimeout(() => scrollToSection(hash), 120);
    return () => window.clearTimeout(timer);
  }, [scrollToSection]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (catalogState !== "ready") return;
    restoreScrollPosition();
  }, [catalogState, restoreScrollPosition]);

  useEffect(() => {
    const selected = modal.selectedProduct;
    if (!selected) return;
    const titleBase = storefrontProductTitle(selected, products);
    document.title = shopProductDocumentTitle(titleBase);
    const canonicalPath = shopProductCanonicalPath(
      shopBasePath,
      { id: selected.id, name: selected.name, category: String(selected.category) },
      { produit: searchParams.get("produit") },
    );
    const href = new URL(canonicalPath, window.location.origin).toString();
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = href;
  }, [modal.selectedProduct, products, shopBasePath, searchParams]);

  const [bannerSeedLabel, setBannerSeedLabel] = useState<string | null>(null);
  const [customProductId, setCustomProductId] = useState<number | null>(null);
  const [customSize, setCustomSize] = useState<string | null>(null);
  const consumeBannerSeed = useCallback(() => setBannerSeedLabel(null), []);
  const consumeCustomProductSeed = useCallback(() => {
    setCustomProductId(null);
    setCustomSize(null);
  }, []);

  const openCustom = useCallback((options?: import("@/lib/shop/atelier-open-options").OpenCustomOptions) => {
    const raw = options?.initialLabel?.trim();
    if (raw) {
      setBannerSeedLabel(bannerConfiguratorInitialLabel(raw));
    }
    const productId = options?.initialProductId;
    const size = options?.initialSize?.trim();
    setCustomProductId(typeof productId === "number" && productId > 0 ? productId : null);
    setCustomSize(size || null);
    setPersonalizeOpen(true);
  }, []);

  useEffect(() => {
    if (typeof requestIdleCallback === "undefined") return;
    const id = requestIdleCallback(() => {
      void import("@/components/organisms/shop/personalize-modal");
    });
    return () => cancelIdleCallback(id);
  }, []);

  const scrollToAtelierLanding = useCallback(() => {
    const landOnHero = () => {
      if (document.getElementById("atelier-custom-hero")) {
        scrollToSection("atelier-custom-hero");
        return true;
      }
      return false;
    };
    if (landOnHero()) return;
    scrollToSection("atelier-custom");
    window.setTimeout(landOnHero, 280);
    window.setTimeout(landOnHero, 720);
  }, [scrollToSection]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace(/^#/, "");
    if (hash !== "atelier-custom") return;
    const timer = window.setTimeout(() => scrollToAtelierLanding(), 200);
    return () => window.clearTimeout(timer);
  }, [scrollToAtelierLanding]);

  const openCustomFromProduct = useCallback(
    (product: ShopProduct, size: string) => {
      modal.closeProductModal();
      openCustom({ initialProductId: product.id, initialSize: size });
    },
    [modal, openCustom],
  );

  function addToCart(from: HTMLElement) {
    const { selectedProduct, selectedSize, selectedQuantity, jerseyColor } = modal;
    if (catalogState === "error") return;
    if (!selectedProduct || !selectedSize) return;
    if (!isShopProductInStock(selectedProduct)) return;
    const saleProduct = resolveSaleProduct(selectedProduct, products, jerseyColor);
    cart.addLine(saleProduct, selectedSize, selectedQuantity);
    modal.clearSelectionAfterAdd();
    launchFromElement(from, "cart", "cart");
  }

  function addPersonalized(line: PersonalizedLineInput) {
    if (catalogState === "error") return;
    const models = enabledAtelierModels(atelierConfig);
    const model =
      models.find((m) => m.id === line.modelId || m.productId === line.productId) ?? models[0];
    const product =
      (model ? resolvePersonalizationShopProduct(products, model, PRODUCTS) : undefined) ??
      personalizationProduct;
    if (!product) return;
    cart.addPersonalizedLine(product, line.size, line.qty, line.personalization);
    setPersonalizeOpen(false);
    if (!shopAuth.user) {
      stashAuthCallbackNext("/checkout");
    }
  }

  const goToCheckout = useCallback(() => {
    if (catalogState === "error") return;
    cart.persist();
    if (!shopAuth.user) {
      stashAuthCallbackNext("/checkout");
      openAuth("Connectez-vous pour finaliser votre commande personnalisée.");
      return;
    }
    cart.setOpen(false);
    router.push("/checkout");
  }, [cart, catalogState, openAuth, router, shopAuth.user]);

  const onAuthAuthenticatedAfterPersonalize = useCallback(() => {
    const next = consumeAuthCallbackNext("");
    if (!next.includes("checkout")) return;
    cart.persist();
    cart.setOpen(false);
    router.push(next);
  }, [cart, router]);

  function openCart() {
    if (cart.count > 0) {
      goToCheckout();
      return;
    }
    cart.setOpen(true);
  }

  return (
    <DingryI18nProvider>
    <ShopStorefrontCopyProvider adminAdjust={adminSession}>
    <div className="dingry-shop relative h-dvh w-full overflow-x-hidden overflow-hidden bg-[#050505] text-white">
      <BackgroundGradientAnimation
        interactive={false}
        paused={Boolean(modal.selectedProduct) || cart.open || wishlistOpen || authOpen || personalizeOpen}
      />
      <ShopNav
        shopBasePath={shopBasePath}
        cartCount={cart.count}
        favoriteCount={wishlist.favoriteCount}
        accountActive={Boolean(shopAuth.user)}
        onOpenAccount={() => openAuth()}
        onOpenFavorites={() => setWishlistOpen(true)}
        onOpenCart={openCart}
        onScrollToSection={scrollToSection}
        onOpenCustom={scrollToAtelierLanding}
        navMagnet={navMagnet}
        catalogBrand={{
          value: effectiveBrand,
          onChange: handleNavCatalogBrandChange,
        }}
      />
      <div
        ref={pageScrollRef}
        className={`dingry-page relative z-10 h-full overscroll-y-contain bg-[#050505] [overflow-anchor:none] ${
          cart.open ? "overflow-hidden" : "overflow-x-hidden overflow-y-auto"
        }`}
      >
        <ShopHero
          onDiscoverCollection={scrollToCatalogueWithNavMagnet}
          adminAdjust={adminSession}
          brandFocus={activeFilter === CATALOG_FILTER_ALL_BRANDS ? null : effectiveBrand}
        />
        <div className={DINGRY_SHOP_SHELL_CLASS}>
          <div id="catalogue-landing" className={CATALOG_SCROLL_OFFSET_CLASS} aria-hidden />
          <CatalogSection
            tabValue={tabValue}
            onTabChange={handleTabChange}
            catalogBrand={activeBrand}
            onCatalogBrandSelect={handleCatalogBrandChange}
            onCatalogBrandClear={handleCatalogBrandClear}
            catalogState={catalogState}
            onRetry={retry}
            filterKey={catalogFilterKey}
            products={catalogGridProducts}
            dingryMadaProducts={dingryMadaCatalogProducts}
            flipPairs={flipPairs}
            onOpenProduct={modal.openProductModal}
            wishlistIds={wishlist.ids}
            onToggleWishlist={onToggleCatalogWishlist}
            showAdminIdBadge={adminSession}
            adminAdjust={adminSession}
          />
          <LazyWhenVisible
            scrollRootRef={pageScrollRef}
            id="editorial-banners"
            prefetch={prefetchBrandHeritageBanners}
            rootMargin="280px 0px 64px 0px"
            placeholderClassName="dingry-gold-rule-top min-h-[24rem] [contain-intrinsic-size:auto_24rem] [content-visibility:auto]"
          >
            <BrandHeritageBanners onDiscoverBrand={handleDiscoverBrandBanner} adminAdjust={adminSession} />
          </LazyWhenVisible>
          <LazyWhenVisible
            scrollRootRef={pageScrollRef}
            id="atelier-custom"
            prefetch={prefetchAtelierCustomSection}
            rootMargin="480px 0px 48px 0px"
            placeholderClassName="dingry-gold-rule-top min-h-[min(100dvh,56rem)] [contain-intrinsic-size:auto_56rem]"
          >
            <AtelierCustomSection
              config={atelierConfig}
              onOpenCustom={openCustom}
              adminAdjust={adminSession}
            />
          </LazyWhenVisible>
          <div className={DINGRY_SHOP_LOWER_BAND_CLASS}>
            <LazyWhenVisible
              scrollRootRef={pageScrollRef}
              id="heritage"
              prefetch={prefetchHeritageSection}
              rootMargin="420px 0px 48px 0px"
              placeholderClassName="dingry-gold-rule-top min-h-[14rem] [contain-intrinsic-size:auto_14rem]"
            >
              <HeritageSection scrollToBlock={scrollToSection} adminAdjust={adminSession} />
            </LazyWhenVisible>
            <LazyWhenVisible
              scrollRootRef={pageScrollRef}
              id="lookbook"
              prefetch={prefetchLookbookStrip}
              rootMargin="520px 0px 48px 0px"
              placeholderClassName="dingry-gold-rule-top min-h-[18rem] [contain-intrinsic-size:auto_18rem]"
            >
              <LookbookCatalogStrip adminAdjust={adminSession} />
            </LazyWhenVisible>
            <LazyWhenVisible
              scrollRootRef={pageScrollRef}
              prefetch={prefetchShopFooter}
              rootMargin="320px 0px 32px 0px"
              placeholderClassName="min-h-32 [contain-intrinsic-size:auto_8rem]"
            >
              <ShopFooter
                adminAdjust={adminSession}
                shopBasePath={shopBasePath}
                onScrollToCatalogue={() => scrollToSection("catalogue")}
                onScrollToSection={scrollToSection}
                onSelectCatalogFilter={(filter) => {
                  selectFilter(filter);
                  scrollToSection("catalogue");
                }}
                onOpenAtelierCustom={scrollToAtelierLanding}
              />
            </LazyWhenVisible>
          </div>
        </div>
      </div>

      <PersonalizeModal
        open={personalizeOpen}
        products={products}
        atelierConfig={atelierConfig}
        fallbackProduct={personalizationProduct}
        bannerSeedLabel={bannerSeedLabel}
        onBannerSeedConsumed={consumeBannerSeed}
        initialProductId={customProductId}
        initialSize={customSize}
        onProductSeedConsumed={consumeCustomProductSeed}
        onClose={() => setPersonalizeOpen(false)}
        onSubmit={addPersonalized}
      />
      <ProductModal
        modal={modal}
        products={products}
        flipPairs={flipPairs}
        wishlistIds={wishlist.ids}
        onToggleWishlist={onToggleCatalogWishlist}
        onAddToCart={addToCart}
        atelierConfig={atelierConfig}
        onOpenCustom={openCustomFromProduct}
        purchaseDisabled={catalogState === "error"}
      />
      <PaymentToast visible={cart.toastVisible} />
      <CartDrawer
        open={cart.open}
        onClose={() => cart.setOpen(false)}
        items={cart.items}
        count={cart.count}
        total={cart.total}
        confirmation={cart.confirmation}
        onDismissConfirmation={cart.dismissConfirmation}
        onUpdateQuantity={cart.updateQuantity}
        onUpdateSize={cart.updateSize}
        onRemove={cart.removeLine}
        onCheckout={goToCheckout}
        checkoutDisabled={catalogState === "error"}
        onDiscoverCollection={() => {
          cart.setOpen(false);
          scrollToCatalogueWithNavMagnet();
        }}
        catalogProducts={products}
      />
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlist.ids}
        products={products}
        shopBasePath={shopBasePath}
        purchaseDisabled={catalogState === "error"}
        onOpenProduct={modal.openProductModal}
        onToggleWishlist={onToggleCatalogWishlist}
        onDiscoverCollection={() => {
          setWishlistOpen(false);
          scrollToCatalogueWithNavMagnet();
        }}
        onAddToCart={(product, size, from) => {
          if (catalogState === "error") return;
          if (!isShopProductInStock(product)) return;
          cart.addLine(product, size, 1);
          launchFromElement(from, "cart", "cart");
        }}
      />
      <AuthModal
        open={authOpen}
        reason={authReason}
        accountUser={shopAuth.user ? { email: shopAuth.user.email } : null}
        accessToken={shopAuth.session?.access_token ?? null}
        onSignOut={shopAuth.signOut}
        onAuthenticated={onAuthAuthenticatedAfterPersonalize}
        onClose={() => {
          setAuthOpen(false);
          setAuthReason(undefined);
        }}
      />
    </div>
    </ShopStorefrontCopyProvider>
    </DingryI18nProvider>
  );
}

export default function DingryShopPage() {
  return (
    <FlyAnimationProvider>
      <DingryShopPageInner />
    </FlyAnimationProvider>
  );
}
