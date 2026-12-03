"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, CircleUser, Heart, Menu, X } from "lucide-react";
import { LayoutGroup, motion, useAnimation, useReducedMotion } from "motion/react";
import { useFlyAnimationOptional } from "@/hooks/use-fly-animation";
import { DingryLogo } from "@/components/atoms/dingry-logo";
import { DINGRY_SHOP_SHELL_CLASS } from "@/components/organisms/shop/catalog-layout";
import { CatalogBrandTabs } from "@/components/organisms/shop/catalog-brand-tabs";
import {
  catalogBrandNavCollectionLabel,
  NAV_COLLECTION_BRAND_MENU,
  type CatalogBrandFilter,
} from "@/lib/catalog-brand";
import type { Brand } from "@/lib/admin/types";
import { shopHref, type ShopBasePath } from "@/lib/shop-base-path";
import { shopSectionHref } from "@/lib/shop-section-href";
import { cn } from "@/lib/utils";
import { DingryLocaleToggle } from "@/components/atoms/dingry-locale-toggle";
import { useTranslation } from "@/hooks/use-translation";
import {
  DINGRY_MODAL_PANEL_TRANSITION,
  DINGRY_NAV_MOBILE_DIALOG_CLASS,
  isDialogBackdropDismissTarget,
  supportsNativeModalDialog,
} from "@/components/molecules/dingry-native-dialog";

const NAV_SECTION_LINKS = [["catalogue", "nav.collection"]] as const;

const NAV_HERITAGE_LINK = ["heritage", "nav.heritage"] as const;

const NAV_LOOKBOOK_LINK = ["lookbook", "nav.lookbook"] as const;

type ShopNavSectionId =
  | (typeof NAV_SECTION_LINKS)[number][0]
  | (typeof NAV_HERITAGE_LINK)[0]
  | (typeof NAV_LOOKBOOK_LINK)[0];
type ShopNavActiveSection = ShopNavSectionId | "custom";

const NAV_MENU_INDICATOR_LAYOUT_ID = "dingry-shop-nav-menu-indicator";

export type ShopNavMagnet = { section: ShopNavActiveSection; at: number };

const NAV_SCROLL_TARGETS: { section: ShopNavActiveSection; elementId: string }[] = [
  { section: "catalogue", elementId: "catalogue" },
  { section: "custom", elementId: "atelier-custom-hero" },
  { section: "heritage", elementId: "heritage" },
  { section: "lookbook", elementId: "lookbook" },
];

function ShopNavCatalogMenu({
  isActive,
  reduceMotion,
  collectionLabel,
  brandValue,
  onBrandChange,
  onGoCatalogue,
}: {
  isActive: boolean;
  reduceMotion: boolean | null;
  collectionLabel: string;
  brandValue: CatalogBrandFilter;
  onBrandChange: (brand: CatalogBrandFilter) => void;
  onGoCatalogue: () => void;
}) {
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [submenuEntered, setSubmenuEntered] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, minWidth: 260 });

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setMenuOpen(false), 140);
  }, [clearCloseTimer]);

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    setMenuPos({
      top: rect.bottom,
      left: Math.max(8, rect.left),
      minWidth: Math.max(260, rect.width + 24),
    });
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    updateMenuPosition();
    setMenuOpen(true);
  }, [clearCloseTimer, updateMenuPosition]);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setMenuOpen(false);
  }, [clearCloseTimer]);

  const toggleMenu = useCallback(() => {
    if (menuOpen) {
      closeMenu();
      return;
    }
    openMenu();
  }, [closeMenu, menuOpen, openMenu]);

  useEffect(() => {
    setMenuMounted(true);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      setSubmenuEntered(false);
      return;
    }
    const frame = requestAnimationFrame(() => {
      setSubmenuEntered(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    updateMenuPosition();
    const onViewportChange = () => updateMenuPosition();
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [menuOpen, updateMenuPosition]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (triggerRef.current?.contains(target) || menuPanelRef.current?.contains(target)) return;
      closeMenu();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [closeMenu, menuOpen]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  const submenu =
    menuMounted && menuOpen
      ? createPortal(
          <div
            ref={menuPanelRef}
            id={menuId}
            role="menu"
            aria-label={collectionLabel}
            style={{
              position: "fixed",
              top: menuPos.top,
              left: menuPos.left,
              minWidth: menuPos.minWidth,
              paddingTop: 8,
              zIndex: 120,
            }}
            className={cn(
              "dingry-nav-catalog-submenu dingry-nav-catalog-submenu--column",
              submenuEntered && "dingry-nav-catalog-submenu--open",
            )}
            onMouseEnter={openMenu}
            onMouseLeave={scheduleClose}
          >
            <ul className="dingry-gold-rule-top dingry-nav-catalog-submenu-panel m-0 list-none py-1.5">
              {NAV_COLLECTION_BRAND_MENU.map((entry) => {
                const selected = brandValue === entry.brand;
                return (
                  <li key={entry.brand} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      className={cn(
                        "dingry-interactive-luxe w-full px-4 py-2.5 text-left text-[10px] tracking-[0.14em] text-white/55 uppercase transition-colors hover:bg-white/[0.06] hover:text-white lg:text-[11px] lg:tracking-[0.16em]",
                        selected && "bg-white/[0.04] text-[#fcf6ba]",
                      )}
                      onClick={() => {
                        onBrandChange(entry.brand);
                        onGoCatalogue();
                        closeMenu();
                      }}
                    >
                      {entry.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )
      : null;

  return (
    <div
      className={cn(
        "dingry-nav-catalog-menu group relative inline-flex",
        menuOpen && "dingry-nav-catalog-menu--open",
      )}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      onFocusCapture={openMenu}
      onBlurCapture={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && menuPanelRef.current?.contains(next)) return;
        scheduleClose();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        className={cn(
          "dingry-nav-menu-link dingry-interactive-luxe relative flex min-h-11 items-center gap-1 px-1.5 text-xs tracking-[0.26em] text-white/45 uppercase hover:text-white lg:px-2 lg:text-[0.8125rem] lg:tracking-[0.28em]",
          isActive && "dingry-nav-menu-link--active",
        )}
      >
        {isActive && !reduceMotion ? (
          <motion.span
            layoutId={NAV_MENU_INDICATOR_LAYOUT_ID}
            className="dingry-nav-menu-link-indicator"
            transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.78 }}
            aria-hidden
          />
        ) : isActive && reduceMotion ? (
          <span className="dingry-nav-menu-link-indicator" aria-hidden />
        ) : null}
        <span className="relative z-[1]">{collectionLabel}</span>
        <ChevronDown
          size={14}
          strokeWidth={1.75}
          className={cn(
            "relative z-[1] shrink-0 text-white/40 transition-transform duration-200 group-hover:text-white/70 group-focus-within:text-white/70 group-hover:rotate-180 group-focus-within:rotate-180",
            menuOpen && "rotate-180 text-white/70",
          )}
          aria-hidden
        />
      </button>
      {submenu}
    </div>
  );
}

function activeSectionFromScroll(scroller: HTMLElement): ShopNavActiveSection {
  const shop = scroller.closest(".dingry-shop");
  const navH = shop
    ? parseFloat(getComputedStyle(shop).getPropertyValue("--dingry-nav-h")) || 0
    : 0;
  const probeY = scroller.getBoundingClientRect().top + navH + 48;
  let pick: ShopNavActiveSection = "catalogue";
  let bestTop = Number.NEGATIVE_INFINITY;
  for (const target of NAV_SCROLL_TARGETS) {
    const node = document.getElementById(target.elementId);
    if (!node) continue;
    const top = node.getBoundingClientRect().top;
    if (top <= probeY && top > bestTop) {
      bestTop = top;
      pick = target.section;
    }
  }
  return pick;
}

function ShopNavMobileMenuPanel({
  accountActive,
  onOpenAccount,
  onOpenCustom,
  onGoSection,
  onOpenCustomClick,
  catalogBrand,
  t,
}: {
  accountActive: boolean;
  onOpenAccount?: () => void;
  onOpenCustom?: () => void;
  onGoSection: (id: ShopNavSectionId) => void;
  onOpenCustomClick: () => void;
  catalogBrand?: { value: CatalogBrandFilter; onChange: (brand: CatalogBrandFilter) => void };
  t: (key: string) => string;
}) {
  return (
    <>
      {onOpenAccount ? (
        <button
          type="button"
          onClick={() => {
            onOpenAccount();
          }}
          className="dingry-interactive-luxe mb-3 flex w-full items-center gap-3 rounded-sm border border-white/15 bg-white/[0.04] px-3 py-3 text-left text-[11px] font-medium tracking-[0.14em] text-white/88 uppercase transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <CircleUser
            size={20}
            strokeWidth={1.75}
            className={accountActive ? "shrink-0 text-[#fcf6ba]" : "shrink-0 stroke-current"}
            aria-hidden
          />
          <span>{accountActive ? t("nav.myAccount") : t("nav.signIn")}</span>
        </button>
      ) : null}
      <p className="dingry-typo-manifesto mb-1 text-[10px] text-white/55">{t("brand.manifesto")}</p>
      <ul className="mt-2 flex flex-col gap-0.5">
        <li key="catalogue">
          <button
            type="button"
            onClick={() => onGoSection("catalogue")}
            className="dingry-interactive-luxe w-full py-3 text-left text-xs tracking-[0.25em] text-white/75 uppercase transition-colors hover:text-white"
          >
            {t("nav.collection")}
          </button>
        </li>
        {catalogBrand ? (
          <li key="nav-brands" className="border-b border-white/10 pb-3">
            <CatalogBrandTabs
              value={catalogBrand.value}
              onChange={(brand) => {
                catalogBrand.onChange(brand);
                onGoSection("catalogue");
              }}
              layoutId="dingry-nav-brand-tabs-mobile"
              placement="menu"
              scrollActiveIntoView
              labelForTab={(tab: string) => catalogBrandNavCollectionLabel(tab as Brand)}
            />
          </li>
        ) : null}
        {onOpenCustom ? (
          <li>
            <button
              type="button"
              onClick={onOpenCustomClick}
              className={cn(
                "dingry-catalog-custom-tab dingry-nav-custom-tab dingry-interactive-luxe w-full px-4 py-3 text-left text-[10px] font-medium uppercase tracking-[0.2em]",
              )}
            >
              <span className="gold-text">{t("nav.custom")}</span>
            </button>
          </li>
        ) : null}
        {NAV_SECTION_LINKS.filter(([id]) => id !== "catalogue").map(([id, labelKey]) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onGoSection(id)}
              className="dingry-interactive-luxe w-full py-3 text-left text-xs tracking-[0.25em] text-white/75 uppercase transition-colors hover:text-white"
            >
              {t(labelKey)}
            </button>
          </li>
        ))}
        <li key={NAV_HERITAGE_LINK[0]}>
          <button
            type="button"
            onClick={() => onGoSection(NAV_HERITAGE_LINK[0])}
            className="dingry-interactive-luxe w-full py-3 text-left text-xs tracking-[0.25em] text-white/75 uppercase transition-colors hover:text-white"
          >
            {t(NAV_HERITAGE_LINK[1])}
          </button>
        </li>
        <li key={NAV_LOOKBOOK_LINK[0]}>
          <button
            type="button"
            onClick={() => onGoSection(NAV_LOOKBOOK_LINK[0])}
            className="dingry-interactive-luxe w-full py-3 text-left text-xs tracking-[0.25em] text-white/75 uppercase transition-colors hover:text-white"
          >
            {t(NAV_LOOKBOOK_LINK[1])}
          </button>
        </li>
      </ul>
    </>
  );
}

function LegacyShopNavMobileMenu({
  open,
  reduceMotion,
  mobileNavLabel,
  panel,
}: {
  open: boolean;
  reduceMotion: boolean | null;
  mobileNavLabel: string;
  panel: ReactNode;
}) {
  if (!open) return null;

  return (
    <motion.div
      id="dingry-nav-mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={mobileNavLabel}
      initial={reduceMotion ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="dingry-nav-mobile-menu absolute inset-x-0 top-full z-[60] border-t border-white/10 bg-[#12151c]/98 px-4 py-3 shadow-[0_16px_40px_rgb(0_0_0/0.45)] backdrop-blur-md md:hidden"
    >
      {panel}
    </motion.div>
  );
}

function ShopNavActions({
  cartCount,
  favoriteCount,
  accountActive,
  onOpenAccount,
  onOpenFavorites,
  onOpenCart,
  favorisControls,
  cartControls,
}: {
  cartCount: number;
  favoriteCount: number;
  accountActive?: boolean;
  onOpenAccount?: () => void;
  onOpenFavorites?: () => void;
  onOpenCart: () => void;
  favorisControls: ReturnType<typeof useAnimation>;
  cartControls: ReturnType<typeof useAnimation>;
}) {
  const { t } = useTranslation();

  return (
    <>
      {onOpenAccount ? (
        <button
          type="button"
          onClick={onOpenAccount}
          aria-label={accountActive ? t("nav.accountConnected") : t("nav.signIn")}
          className="dingry-interactive-luxe hidden h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/[0.06] text-white/75 hover:bg-white/[0.1] hover:text-white md:flex"
        >
          <CircleUser
            size={20}
            strokeWidth={1.75}
            className={accountActive ? "text-[#fcf6ba]" : "stroke-current"}
            aria-hidden
          />
        </button>
      ) : null}
      {onOpenFavorites ? (
        <button
          type="button"
          data-fly-target="favorites"
          onClick={onOpenFavorites}
          aria-label={
            favoriteCount > 0
              ? t(favoriteCount > 1 ? "nav.favoritesOther" : "nav.favoritesOne", { count: favoriteCount })
              : t("nav.browseFavorites")
          }
          className="dingry-nav-favoris-btn dingry-interactive-luxe relative flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/[0.06] text-white/75 hover:bg-white/[0.1] hover:text-white"
        >
          <motion.span animate={favorisControls} className="inline-flex">
            <Heart
              size={20}
              strokeWidth={1.75}
              className={
                favoriteCount > 0
                  ? "dingry-nav-favoris-heart--on"
                  : "dingry-nav-favoris-heart-idle fill-none"
              }
              aria-hidden
            />
          </motion.span>
          {favoriteCount > 0 ? (
            <span className="dingry-nav-favoris-badge absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-sm px-1 text-[10px] font-bold tabular-nums leading-none">
              {favoriteCount}
            </span>
          ) : null}
        </button>
      ) : null}
      <button
        type="button"
        data-fly-target="cart"
        onClick={onOpenCart}
        aria-label={
          cartCount > 0
            ? t(cartCount > 1 ? "nav.cartOther" : "nav.cartOne", { count: cartCount })
            : t("nav.openCart")
        }
        className="dingry-interactive-luxe dingry-nav-cart-btn relative flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/[0.06] text-white/90 hover:bg-white/[0.1] hover:text-white"
      >
        <motion.span animate={cartControls} className="inline-flex">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="9" cy="20" r="1.25" fill="currentColor" stroke="none" />
            <circle cx="17" cy="20" r="1.25" fill="currentColor" stroke="none" />
            <path d="M2 3h2.2l2.4 12.4a1.5 1.5 0 0 0 1.48 1.22h9.56a1.5 1.5 0 0 0 1.47-1.18L21 7H6" />
          </svg>
        </motion.span>
        {cartCount > 0 ? (
          <span className="dingry-nav-favoris-badge absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-sm px-1 text-[10px] font-bold tabular-nums leading-none">
            {cartCount}
          </span>
        ) : null}
      </button>
    </>
  );
}

type ShopNavProps = {
  cartCount: number;
  favoriteCount?: number;
  accountActive?: boolean;
  onOpenAccount?: () => void;
  onOpenFavorites?: () => void;
  onOpenCart: () => void;
  onScrollToSection: (id: string) => void;
  /** Ouvre le configurateur tee (bouton doré CUSTOM). */
  onOpenCustom?: () => void;
  /** Impulsion « aimantée » sur la barre (ex. CTA hero → catalogue). */
  navMagnet?: ShopNavMagnet;
  /** Aperçu CRM : même chrome, sans `position: fixed` sur la page admin. */
  embedded?: boolean;
  /** `/` ou `/websitedx` — logo renvoie au sommet de la boutique courante. */
  shopBasePath?: ShopBasePath;
  /** Marques sous-menu Collection (desktop + mobile). */
  catalogBrand?: { value: CatalogBrandFilter; onChange: (brand: CatalogBrandFilter) => void };
};

export function ShopNav({
  cartCount,
  favoriteCount = 0,
  accountActive = false,
  onOpenAccount,
  onOpenFavorites,
  onOpenCart,
  onScrollToSection,
  onOpenCustom,
  navMagnet,
  embedded = false,
  shopBasePath = "/",
  catalogBrand,
}: ShopNavProps) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const onHeritagePage = pathname.includes("/heritage");
  const { t } = useTranslation();
  const fly = useFlyAnimationOptional();
  const reduceMotion = useReducedMotion();
  const favorisControls = useAnimation();
  const cartControls = useAnimation();
  const navMenuControls = useAnimation();
  const catalogueLinkControls = useAnimation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<ShopNavActiveSection | null>(null);
  const [navMagnetFlash, setNavMagnetFlash] = useState(false);
  const mobileMenuDialogRef = useRef<HTMLDialogElement>(null);
  const [nativeMobileMenu, setNativeMobileMenu] = useState(false);

  useEffect(() => {
    setNativeMobileMenu(supportsNativeModalDialog());
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    if (nativeMobileMenu) {
      mobileMenuDialogRef.current?.close();
    }
  }, [nativeMobileMenu]);

  useEffect(() => {
    if (embedded || onHeritagePage) return;
    const scroller = document.querySelector<HTMLElement>(".dingry-page");
    if (!scroller) return;

    let rafId = 0;
    const sync = () => {
      rafId = 0;
      setActiveSection(activeSectionFromScroll(scroller));
    };
    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(sync);
    };

    sync();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [embedded, onHeritagePage]);

  useEffect(() => {
    if (!navMagnet?.at) return;
    setActiveSection(navMagnet.section);
    setNavMagnetFlash(true);
    const flashTimer = window.setTimeout(() => setNavMagnetFlash(false), 560);
    if (!reduceMotion) {
      void navMenuControls.start({
        y: [0, 4, 0],
        transition: { type: "spring", stiffness: 380, damping: 26, mass: 0.8 },
      });
    }
    return () => window.clearTimeout(flashTimer);
  }, [navMagnet?.at, navMagnet?.section, navMenuControls, reduceMotion]);

  useEffect(() => {
    if (nativeMobileMenu || !mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, nativeMobileMenu, closeMobileMenu]);

  useEffect(() => {
    if (!nativeMobileMenu) return;
    const dialog = mobileMenuDialogRef.current;
    if (!dialog) return;

    const onDialogClose = () => {
      setMobileMenuOpen(false);
    };

    const onDialogClick = (event: MouseEvent) => {
      if (isDialogBackdropDismissTarget(event.target, dialog)) {
        dialog.close();
      }
    };

    dialog.addEventListener("close", onDialogClose);
    dialog.addEventListener("click", onDialogClick);
    return () => {
      dialog.removeEventListener("close", onDialogClose);
      dialog.removeEventListener("click", onDialogClick);
    };
  }, [nativeMobileMenu]);

  useEffect(() => {
    if (!nativeMobileMenu) return;
    const dialog = mobileMenuDialogRef.current;
    if (!dialog) return;
    if (mobileMenuOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [mobileMenuOpen, nativeMobileMenu]);

  useEffect(() => {
    if (!fly?.pulse || reduceMotion) return;
    const controls = fly.pulse.target === "cart" ? cartControls : favorisControls;
    void controls.start({
      scale: [1, 1.22, 1],
      transition: { duration: 0.55, ease: "easeOut" },
    });
  }, [fly?.pulse, cartControls, favorisControls, reduceMotion]);

  function goSection(id: ShopNavSectionId) {
    setActiveSection(id);
    if (onHeritagePage) {
      router.push(shopSectionHref(shopBasePath, id));
    } else {
      onScrollToSection(id);
    }
    closeMobileMenu();
  }

  const mobileNavPanel = (
    <ShopNavMobileMenuPanel
      accountActive={accountActive}
      onOpenAccount={
        onOpenAccount
          ? () => {
              onOpenAccount();
              closeMobileMenu();
            }
          : undefined
      }
      onOpenCustom={onOpenCustom}
      onGoSection={goSection}
      onOpenCustomClick={() => {
        setActiveSection("custom");
        onOpenCustom?.();
        closeMobileMenu();
      }}
      catalogBrand={
        catalogBrand
          ? {
              value: catalogBrand.value,
              onChange: (brand) => {
                catalogBrand.onChange(brand);
                closeMobileMenu();
              },
            }
          : undefined
      }
      t={t}
    />
  );

  function renderDesktopNavSection([id, labelKey]: readonly [ShopNavSectionId, string]) {
    const isActive = activeSection === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => goSection(id)}
        className={cn(
          "dingry-nav-menu-link dingry-interactive-luxe relative min-h-11 px-1.5 text-xs tracking-[0.26em] text-white/45 uppercase hover:text-white lg:px-2 lg:text-[0.8125rem] lg:tracking-[0.28em]",
          isActive && "dingry-nav-menu-link--active",
        )}
      >
        {isActive && !reduceMotion ? (
          <motion.span
            layoutId={NAV_MENU_INDICATOR_LAYOUT_ID}
            className="dingry-nav-menu-link-indicator"
            transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.78 }}
            aria-hidden
          />
        ) : isActive && reduceMotion ? (
          <span className="dingry-nav-menu-link-indicator" aria-hidden />
        ) : null}
        <span className="relative z-[1]">{t(labelKey)}</span>
      </button>
    );
  }

  return (
    <nav
      className={cn(
        embedded
          ? "dingry-shop-nav-bar dingry-gold-rule-bottom relative z-10"
          : "dingry-shop-nav-bar dingry-gold-rule-bottom fixed top-0 left-0 right-0 z-50",
        navMagnetFlash && "dingry-shop-nav-bar--magnet",
      )}
    >
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden focusable="false">
        <defs>
          <linearGradient id="dingry-silver-gradient-nav" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e8eaed" />
            <stop offset="35%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
          <linearGradient id="dingry-gold-gradient-nav" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#bf953f" />
            <stop offset="38%" stopColor="#fcf6ba" />
            <stop offset="50%" stopColor="#fbf5b7" />
            <stop offset="62%" stopColor="#fcf6ba" />
            <stop offset="100%" stopColor="#b38728" />
          </linearGradient>
        </defs>
      </svg>
      <div
        className={`${DINGRY_SHOP_SHELL_CLASS} dingry-nav-shell relative flex items-center justify-between py-2 max-md:pl-0 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center md:py-3`}
      >
        <div className="flex w-full min-w-0 items-center justify-between gap-2 md:contents">
          <div className="flex min-w-0 items-center gap-2 md:gap-4">
            <button
              type="button"
              className="dingry-nav-burger dingry-interactive-luxe relative z-20 flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-white/20 bg-white/[0.06] text-white/90 hover:bg-white/[0.1] hover:text-white md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="dingry-nav-mobile-menu"
              aria-label={mobileMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? (
                <X size={20} strokeWidth={1.75} aria-hidden />
              ) : (
                <Menu size={20} strokeWidth={1.75} aria-hidden />
              )}
            </button>
            <DingryLocaleToggle className="shrink-0 md:hidden" variant="pill" />
            <a
              href={shopHref(shopBasePath, "/")}
              className="dingry-nav-logo dingry-nav-logo--mobile-center flex shrink-0 items-center [perspective:900px] max-md:absolute max-md:left-1/2 max-md:top-1/2 max-md:z-10 max-md:-translate-x-1/2 max-md:-translate-y-1/2"
              aria-label="DINGRY Paris"
            >
              <DingryLogo animate={false} interactive />
            </a>
            <div className="dingry-nav-tagline max-md:hidden">
              <span className="dingry-typo-manifesto">{t("brand.manifesto")}</span>
            </div>
          </div>
          <motion.div
            animate={navMenuControls}
            className="dingry-nav-menu hidden shrink-0 items-center justify-center gap-3 justify-self-center md:flex lg:gap-5"
          >
            <LayoutGroup id="dingry-shop-nav-menu">
              {catalogBrand ? (
                <motion.span animate={catalogueLinkControls} className="inline-flex">
                  <ShopNavCatalogMenu
                    isActive={activeSection === "catalogue"}
                    reduceMotion={reduceMotion}
                    collectionLabel={t(NAV_SECTION_LINKS[0][1])}
                    brandValue={catalogBrand.value}
                    onBrandChange={catalogBrand.onChange}
                    onGoCatalogue={() => goSection("catalogue")}
                  />
                </motion.span>
              ) : (
                renderDesktopNavSection(NAV_SECTION_LINKS[0])
              )}
              {onOpenCustom ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("custom");
                    onOpenCustom();
                  }}
                  className={cn(
                    "dingry-catalog-custom-tab dingry-nav-custom-tab dingry-interactive-luxe min-h-11 shrink-0 px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] lg:px-4 lg:text-[10px] lg:tracking-[0.18em]",
                    activeSection === "custom" && "dingry-nav-custom-tab--active",
                  )}
                >
                  <span className="gold-text">{t("nav.custom")}</span>
                </button>
              ) : null}
              {NAV_SECTION_LINKS.slice(1).map((entry) => renderDesktopNavSection(entry))}
              {renderDesktopNavSection(NAV_HERITAGE_LINK)}
              {renderDesktopNavSection(NAV_LOOKBOOK_LINK)}
            </LayoutGroup>
          </motion.div>
          <div className="relative z-10 ml-auto flex shrink-0 items-center gap-2 justify-self-end md:ml-0 md:gap-3">
            <DingryLocaleToggle className="max-md:hidden" />
            <ShopNavActions
              cartCount={cartCount}
              favoriteCount={favoriteCount}
              accountActive={accountActive}
              onOpenAccount={onOpenAccount}
              onOpenFavorites={onOpenFavorites}
              onOpenCart={onOpenCart}
              favorisControls={favorisControls}
              cartControls={cartControls}
            />
          </div>
        </div>
        {nativeMobileMenu ? (
          <dialog
            ref={mobileMenuDialogRef}
            id="dingry-nav-mobile-menu"
            aria-label={t("nav.mobileNavLabel")}
            className={DINGRY_NAV_MOBILE_DIALOG_CLASS}
            style={{ overscrollBehavior: "contain" }}
          >
            {mobileMenuOpen ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={DINGRY_MODAL_PANEL_TRANSITION}
                className="dingry-nav-mobile-menu w-full border-t border-white/10 bg-[#12151c]/98 px-4 py-3 shadow-[0_16px_40px_rgb(0_0_0/0.45)] backdrop-blur-md"
                style={{ marginTop: "var(--dingry-nav-h)" }}
              >
                {mobileNavPanel}
              </motion.div>
            ) : null}
          </dialog>
        ) : (
          <LegacyShopNavMobileMenu
            open={mobileMenuOpen}
            reduceMotion={reduceMotion}
            mobileNavLabel={t("nav.mobileNavLabel")}
            panel={mobileNavPanel}
          />
        )}
      </div>
    </nav>
  );
}