"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminHeader } from "@/components/organisms/admin/admin-header";
import { AdminGridWorkflowBanner } from "@/components/organisms/admin/admin-grid-workflow-banner";
import { AdminCrmPassage } from "@/components/organisms/admin/admin-crm-passage";
import { AuthGate } from "@/components/organisms/admin/auth-gate";
import { BackupCodesBanner } from "@/components/organisms/admin/backup-codes-banner";
import { useAdminAtelierCustom } from "@/components/organisms/admin/hooks/use-admin-atelier-custom";
import { useAdminLookbook } from "@/components/organisms/admin/hooks/use-admin-lookbook";
import { useAdminOrders } from "@/components/organisms/admin/hooks/use-admin-orders";
import { useAdminProducts } from "@/components/organisms/admin/hooks/use-admin-products";
import { useAdminSession } from "@/components/organisms/admin/hooks/use-admin-session";
import { AtelierCustomTab } from "@/components/organisms/admin/atelier-custom-tab";
import {
  VitrinePublishTab,
  type VitrinePublishPanel,
} from "@/components/organisms/admin/vitrine-publish-tab";
import { OrdersTab } from "@/components/organisms/admin/orders-tab";
import { PromoCodesTab } from "@/components/organisms/admin/promo-codes-tab";
import { CrmChangelogDialog } from "@/components/organisms/admin/crm-changelog-dialog";
import { CrmAdminMemoPostit } from "@/components/molecules/admin/crm-admin-memo-postit";
import { ReleaseBanner } from "@/components/organisms/admin/release-banner";
import { AdminActionToast } from "@/components/organisms/admin/admin-action-toast";
import { AdminCrmTabRow } from "@/components/organisms/admin/admin-crm-tab-row";
import { AdminStockMobileContextSelect } from "@/components/organisms/admin/admin-stock-mobile-context-select";
import { AdminStockPreviewToggle } from "@/components/organisms/admin/admin-stock-preview-toggle";
import { AdminStockViewToggle } from "@/components/organisms/admin/admin-stock-view-toggle";
import { useAdminStockViewPrefs } from "@/components/organisms/admin/hooks/use-admin-stock-view-prefs";
import { AdminCatalogSheetImportDialog } from "@/components/organisms/admin/admin-catalog-sheet-import-dialog";
import { StockTab } from "@/components/organisms/admin/stock-tab";
import { type TabId } from "@/components/organisms/admin/tab-nav";
import {
  countLowStock,
  countPendingShipments,
  countStockPending,
  selectPaypalOrders,
  sumProductStock,
} from "@/lib/admin/order-view";
import { adminLoginNavigationTarget, sanitizeAdminLoginNext } from "@/lib/admin/login-next";
import {
  finishCrmAdminLoadProgress,
  setCrmAdminLoadProgress,
  startCrmAdminLoadProgress,
} from "@/lib/crm-admin-load-progress";
import { startDingryRouteProgress } from "@/lib/dingry-route-progress";
import {
  adminCategoryQueryValue,
  parseAdminCategoryParam,
  parseAdminProductParam,
  readAdminScrollSnapshot,
  saveAdminScrollSnapshot,
} from "@/lib/admin/crm-navigation-state";
import type { AdminLookbookSlideView, AdminProduct } from "@/lib/admin/types";
import type { AdminProductCategoryFilter } from "@/lib/shop-data";

const ProductEditorModal = dynamic(
  () =>
    import("@/components/organisms/admin/product-editor-modal").then((m) => ({
      default: m.ProductEditorModal,
    })),
  { ssr: false },
);

const LookbookEditorModal = dynamic(
  () =>
    import("@/components/organisms/admin/lookbook-editor-modal").then((m) => ({
      default: m.LookbookEditorModal,
    })),
  { ssr: false },
);

/** null = fermé ; { product: null } = création ; { product } = modification. */
type EditorState = { product: AdminProduct | null } | null;
type LookbookEditorState = { slide: AdminLookbookSlideView | null } | null;

function parseTabParam(value: string | null): TabId {
  if (value === "banniere") return "atelier";
  if (value === "lookbook") return "vitrine";
  if (
    value === "produits" ||
    value === "brouillons" ||
    value === "commandes" ||
    value === "atelier" ||
    value === "vitrine" ||
    value === "promos"
  ) {
    return value;
  }
  return "produits";
}

function vitrinePanelFromSearch(section: string | null, tab: string | null): VitrinePublishPanel {
  if (section === "lookbook" || tab === "lookbook") return "lookbook";
  if (section === "origine") return "origine";
  if (section === "entre-photos") return "entre-photos";
  if (section === "atelier" || tab === "atelier" || tab === "banniere") return "atelier";
  return "vitrine";
}

function LoadingScreen({ status = "CRM · chargement" }: { status?: string }) {
  return (
    <div className="dingry-admin flex min-h-screen items-center justify-center px-6">
      <AdminCrmPassage status={status} />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <AdminDashboard />
    </Suspense>
  );
}

function AdminDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const session = useAdminSession();
  const { authenticated, expire } = session;
  const stockViewPrefs = useAdminStockViewPrefs();
  const productsApi = useAdminProducts({ onUnauthorized: expire });
  const ordersApi = useAdminOrders({ onUnauthorized: expire });
  const lookbookApi = useAdminLookbook({ onUnauthorized: expire });
  const atelierApi = useAdminAtelierCustom({ onUnauthorized: expire });
  const { load: loadProducts, reset: resetProducts } = productsApi;
  const { load: loadOrders, reset: resetOrders } = ordersApi;
  const { load: loadLookbook, reset: resetLookbook } = lookbookApi;
  const { load: loadAtelier, reset: resetAtelier } = atelierApi;

  const [tab, setTab] = useState<TabId>(() => parseTabParam(searchParams.get("tab")));
  const [categoryFilter, setCategoryFilter] = useState<AdminProductCategoryFilter>(() =>
    parseAdminCategoryParam(searchParams.get("cat")),
  );
  const [editor, setEditor] = useState<EditorState>(null);
  const [lookbookEditor, setLookbookEditor] = useState<LookbookEditorState>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [visibleDraftIds, setVisibleDraftIds] = useState<string[]>([]);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [catalogImportOpen, setCatalogImportOpen] = useState(false);
  const loginNext = useMemo(
    () => sanitizeAdminLoginNext(searchParams.get("next")),
    [searchParams],
  );
  const wantsShopRedirect = loginNext !== "/admin";
  const shopRedirectStartedRef = useRef(false);
  const pendingShopRedirect = authenticated && wantsShopRedirect && !session.backupCodes;

  const navigateAfterLogin = useCallback(
    (target: string) => {
      const { href, external } = adminLoginNavigationTarget(target);
      if (external) {
        startDingryRouteProgress();
        window.location.assign(href);
        return;
      }
      router.replace(href);
    },
    [router],
  );

  const onVisibleDraftIdsChange = useCallback((ids: string[]) => {
    setVisibleDraftIds(ids);
  }, []);

  const existingProductSkus = useMemo(
    () => productsApi.products.map((p) => p.sku),
    [productsApi.products],
  );

  const gridLocked = productsApi.gridValidated && !productsApi.orderDirty;
  const workflowPhase = productsApi.orderDirty
    ? ("ordering" as const)
    : visibleDraftIds.length > 0 &&
        (tab === "brouillons" || productsApi.gridValidated)
      ? ("publish" as const)
      : null;
  const showWorkflowBanner =
    workflowPhase !== null && (tab === "produits" || tab === "brouillons");

  useEffect(() => {
    if (productsApi.gridValidated && !productsApi.orderDirty && visibleDraftIds.length === 0) {
      productsApi.clearGridValidated();
    }
  }, [
    productsApi.gridValidated,
    productsApi.orderDirty,
    visibleDraftIds.length,
    productsApi.clearGridValidated,
  ]);

  useEffect(() => {
    setTab(parseTabParam(searchParams.get("tab")));
    setCategoryFilter(parseAdminCategoryParam(searchParams.get("cat")));
  }, [searchParams]);

  const vitrinePanel = vitrinePanelFromSearch(searchParams.get("section"), searchParams.get("tab"));
  const lookbookFocusListNumber =
    searchParams.get("lookbookList") ?? searchParams.get("lookbookSlot");
  const lookbookHighlightSlideId = searchParams.get("lookbookSlide");

  useEffect(() => {
    if (!loaded || !authenticated || tab !== "vitrine" || vitrinePanel !== "lookbook") return;
    if (!lookbookHighlightSlideId) return;
    const slide = lookbookApi.slides.find((item) => item.id === lookbookHighlightSlideId);
    if (slide) setLookbookEditor({ slide });
  }, [
    authenticated,
    loaded,
    lookbookHighlightSlideId,
    lookbookApi.slides,
    tab,
    vitrinePanel,
  ]);

  const replaceAdminQuery = useCallback(
    (patch: {
      tab?: TabId;
      cat?: AdminProductCategoryFilter;
      product?: string | null;
      section?: string | null;
    }) => {
      startDingryRouteProgress();
      const params = new URLSearchParams(searchParams.toString());
      if (patch.tab !== undefined) {
        if (patch.tab === "produits") params.delete("tab");
        else params.set("tab", patch.tab);
        if (patch.tab !== "vitrine") params.delete("section");
      }
      if (patch.section !== undefined) {
        if (patch.section) params.set("section", patch.section);
        else params.delete("section");
      }
      if (patch.cat !== undefined) {
        const catValue = adminCategoryQueryValue(patch.cat);
        if (catValue) params.set("cat", catValue);
        else params.delete("cat");
      }
      if (patch.product !== undefined) {
        if (patch.product) params.set("product", patch.product);
        else params.delete("product");
      }
      const query = params.toString();
      router.replace(query ? `/admin?${query}` : "/admin", { scroll: false });
    },
    [router, searchParams],
  );

  const persistListScroll = useCallback(() => {
    if (editor) return;
    if (tab !== "produits" && tab !== "brouillons") return;
    saveAdminScrollSnapshot({ y: window.scrollY, tab, cat: categoryFilter });
  }, [categoryFilter, editor, tab]);

  useEffect(() => {
    if (!loaded || editor) return;
    if (tab !== "produits" && tab !== "brouillons") return;
    const snap = readAdminScrollSnapshot();
    if (!snap || snap.tab !== tab || snap.cat !== categoryFilter) return;
    const id = window.requestAnimationFrame(() => {
      window.scrollTo({ top: snap.y, left: 0, behavior: "auto" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [loaded, editor, tab, categoryFilter]);

  useEffect(() => {
    if (!loaded || editor) return;
    if (tab !== "produits" && tab !== "brouillons") return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        persistListScroll();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [loaded, editor, tab, persistListScroll]);

  useEffect(() => {
    if (!loaded) return;
    const productParam = parseAdminProductParam(searchParams.get("product"));
    if (!productParam) {
      setEditor(null);
      return;
    }
    if (productParam === "new") {
      setEditor({ product: null });
      return;
    }
    const product = productsApi.products.find((item) => item.id === productParam);
    if (product) {
      setEditor((prev) => (prev?.product?.id === product.id ? prev : { product }));
    } else {
      setEditor(null);
    }
  }, [loaded, searchParams, productsApi.products]);

  useEffect(() => {
    if (!pendingShopRedirect) return;
    if (shopRedirectStartedRef.current) return;
    shopRedirectStartedRef.current = true;
    navigateAfterLogin(loginNext);
  }, [pendingShopRedirect, loginNext, navigateAfterLogin]);

  function dismissBackupThenRedirect() {
    session.dismissBackupCodes();
    if (wantsShopRedirect) navigateAfterLogin(loginNext);
  }

  function selectTab(next: TabId) {
    setTab(next);
    persistListScroll();
    replaceAdminQuery({ tab: next, section: next === "vitrine" ? null : undefined });
  }

  function selectVitrinePanel(next: VitrinePublishPanel) {
    replaceAdminQuery({
      tab: "vitrine",
      section: next === "vitrine" ? null : next,
    });
  }

  function selectCategory(next: AdminProductCategoryFilter) {
    setCategoryFilter(next);
    saveAdminScrollSnapshot({ y: window.scrollY, tab, cat: next });
    replaceAdminQuery({ cat: next });
  }

  function closeProductEditor() {
    setEditor(null);
    replaceAdminQuery({ product: null });
    const snap = readAdminScrollSnapshot();
    if (snap) {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: snap.y, left: 0, behavior: "auto" });
      });
    }
  }

  useEffect(() => {
    if (session.booting) startCrmAdminLoadProgress();
  }, [session.booting]);

  useEffect(() => {
    if (session.loginLoading) {
      startCrmAdminLoadProgress();
    }
  }, [session.loginLoading]);

  useEffect(() => {
    if (!session.booting && !authenticated && !session.loginLoading) {
      finishCrmAdminLoadProgress();
    }
  }, [session.booting, authenticated, session.loginLoading]);

  // Session valide → chargement du tableau de bord. 401 → retour au login.
  useEffect(() => {
    if (!authenticated || pendingShopRedirect) {
      setLoaded(false);
      return;
    }
    let cancelled = false;
    startCrmAdminLoadProgress();
    setCrmAdminLoadProgress(0.18);
    let completed = 0;
    const bump = () => {
      completed += 1;
      setCrmAdminLoadProgress(0.18 + (completed / 4) * 0.78);
    };
    void (async () => {
      setLoadError("");
      const [productsResult, ordersResult, lookbookResult, atelierResult] = await Promise.all([
        loadProducts().then((result) => {
          bump();
          return result;
        }),
        loadOrders().then((result) => {
          bump();
          return result;
        }),
        loadLookbook().then((result) => {
          bump();
          return result;
        }),
        loadAtelier().then((result) => {
          bump();
          return result;
        }),
      ]);
      if (cancelled) return;
      if (
        productsResult === "unauthorized" ||
        ordersResult === "unauthorized" ||
        lookbookResult === "unauthorized" ||
        atelierResult === "unauthorized"
      ) {
        expire();
        return;
      }
      const failed: string[] = [];
      if (productsResult !== "ok") failed.push("produits");
      if (ordersResult !== "ok") failed.push("commandes");
      if (lookbookResult !== "ok") failed.push("lookbook");
      if (atelierResult !== "ok") failed.push("atelier");
      if (failed.length > 0) {
        setLoadError(
          `Impossible de charger le CRM (${failed.join(", ")}). Vérifiez Supabase, Blob commandes et la session admin, puis rechargez.`,
        );
      }
      setLoaded(true);
      finishCrmAdminLoadProgress();
    })();
    return () => {
      cancelled = true;
    };
  }, [
    authenticated,
    pendingShopRedirect,
    loadProducts,
    loadOrders,
    loadLookbook,
    loadAtelier,
    expire,
  ]);

  const paypalOrders = useMemo(() => selectPaypalOrders(ordersApi.orders), [ordersApi.orders]);
  const pendingOrders = useMemo(() => countPendingShipments(paypalOrders), [paypalOrders]);
  const stockPendingCount = useMemo(() => countStockPending(ordersApi.orders), [ordersApi.orders]);
  const lowStockCount = useMemo(() => countLowStock(productsApi.products), [productsApi.products]);
  const totalStock = useMemo(() => sumProductStock(productsApi.products), [productsApi.products]);

  function openNew() {
    persistListScroll();
    replaceAdminQuery({ product: "new" });
    setEditor({ product: null });
  }

  function openEdit(product: AdminProduct) {
    persistListScroll();
    replaceAdminQuery({ product: product.id });
    setEditor({ product });
  }

  async function handleDelete(product: AdminProduct): Promise<boolean> {
    const confirmed = window.confirm(
      `Supprimer « ${product.name} » de Dingry collection et son image${product.blobUrl ? " Vercel Blob" : ""} ?`,
    );
    if (!confirmed) return false;
    const error = await productsApi.remove(product);
    if (error) {
      window.alert(error);
      return false;
    }
    return true;
  }

  async function handleLogout() {
    await session.logout();
    resetProducts();
    resetOrders();
    resetLookbook();
    resetAtelier();
    setEditor(null);
    setLookbookEditor(null);
  }

  async function handleDeleteLookbookSlide(slide: AdminLookbookSlideView): Promise<boolean> {
    const confirmed = window.confirm(`Supprimer la slide « ${slide.title} » ?`);
    if (!confirmed) return false;
    const error = await lookbookApi.remove(slide);
    if (error) {
      lookbookApi.setError(error);
      window.alert(error);
      return false;
    }
    return true;
  }

  if (authenticated && wantsShopRedirect && session.backupCodes) {
    return (
      <div className="dingry-admin min-h-screen bg-black text-white">
        <BackupCodesBanner codes={session.backupCodes} onDismiss={dismissBackupThenRedirect} />
      </div>
    );
  }

  if (pendingShopRedirect) {
    return <LoadingScreen status="Ouverture boutique…" />;
  }

  if (session.booting || session.loginLoading || (authenticated && !loaded)) {
    const status = session.loginLoading
      ? "CRM · authenticator"
      : session.booting
        ? "CRM · session"
        : "CRM · données";
    return <LoadingScreen status={status} />;
  }

  if (!authenticated) {
    return (
      <AuthGate
        code={session.totpCode}
        onCodeChange={session.setTotpCode}
        onSubmit={() => void session.login()}
        enrollment={session.totpEnrollment}
        qr={session.totpQr}
        error={session.loginError}
        loading={session.loginLoading}
      />
    );
  }

  if (editor) {
    return (
      <ProductEditorModal
        key={editor.product?.id ?? "new"}
        initial={editor.product}
        makerTemplates={productsApi.makerTemplates}
        catalogProducts={productsApi.products}
        onMakerTemplatesChange={() => void productsApi.refreshMakerTemplates()}
        existingSkus={existingProductSkus}
        busyProductId={productsApi.busyProductId}
        onClose={closeProductEditor}
        onStartNewProduct={() => {
          replaceAdminQuery({ product: "new" });
          setEditor({ product: null });
        }}
        onProductPersisted={(product) => {
          replaceAdminQuery({ product: product.id });
          setEditor({ product });
        }}
        onSubmit={productsApi.save}
        onDelete={handleDelete}
      />
    );
  }

  return (
    <div className="dingry-admin min-h-screen bg-black">
      {session.backupCodes ? (
        <BackupCodesBanner codes={session.backupCodes} onDismiss={session.dismissBackupCodes} />
      ) : null}
      <AdminHeader
        pendingOrders={pendingOrders}
        stockPendingCount={stockPendingCount}
        lowStockCount={lowStockCount}
        totalStock={totalStock}
        onLogout={() => void handleLogout()}
        onOpenChangelog={() => setChangelogOpen(true)}
      />
      <ReleaseBanner onOpenChangelog={() => setChangelogOpen(true)} />
      <CrmChangelogDialog open={changelogOpen} onClose={() => setChangelogOpen(false)} />
      <AdminCatalogSheetImportDialog
        open={catalogImportOpen}
        onClose={() => setCatalogImportOpen(false)}
        onApplied={() => {
          void productsApi.load();
          selectTab("brouillons");
        }}
        onUnauthorized={expire}
      />
      <CrmAdminMemoPostit />

      <div
        className={`dingry-admin max-md:min-w-0 max-md:max-w-full max-md:overflow-x-clip px-6 py-4 md:px-10 md:py-6 [--dingry-admin-header-offset:2.5rem] sm:[--dingry-admin-header-offset:2.65rem] md:[--dingry-admin-header-offset:3.25rem]${showWorkflowBanner ? " pb-28" : ""}`}
      >
        <AdminCrmTabRow
          tab={tab}
          onChange={selectTab}
          hideStockTabsOnNarrow={tab === "produits" || tab === "brouillons"}
          trailing={
            tab === "produits" || tab === "brouillons" ? (
              <div className="flex w-full max-w-full items-center justify-center gap-1.5 md:hidden">
                {!stockViewPrefs.storefrontPreview ? (
                  <AdminStockViewToggle
                    compact
                    mode={stockViewPrefs.viewMode}
                    onChange={stockViewPrefs.setViewMode}
                  />
                ) : null}
              </div>
            ) : undefined
          }
        />

        {loadError ? <p className="mb-6 text-sm text-red-400">{loadError}</p> : null}

        {lookbookEditor ? (
          <LookbookEditorModal
            key={lookbookEditor.slide?.id ?? "new-lookbook"}
            initial={lookbookEditor.slide}
            busySlideId={lookbookApi.busySlideId}
            onClose={() => setLookbookEditor(null)}
            onSubmit={lookbookApi.save}
            onDelete={handleDeleteLookbookSlide}
          />
        ) : null}

        {tab === "produits" || tab === "brouillons" ? (
          <>
            <AdminActionToast toast={productsApi.stockToast} onDismiss={productsApi.dismissStockToast} />
          <StockTab
            products={productsApi.products}
            busyProductId={productsApi.busyProductId}
            error={productsApi.stockError}
            publishFilter={tab === "brouillons" ? "draft" : "live"}
            gridLocked={gridLocked}
            productEditorOpen={Boolean(editor)}
            stockAutosaveStatus={productsApi.stockAutosaveStatus}
            onVisibleDraftIdsChange={onVisibleDraftIdsChange}
            onChangeStock={(product, delta) => productsApi.changeStock(product, delta)}
            onSetStock={(product, next) => productsApi.setStock(product, next)}
            onConfirmStockPending={() => productsApi.confirmStockPending()}
            onRevertBulkEditSession={(snapshot, scope) =>
              productsApi.revertBulkEditSession(snapshot, scope)
            }
            onChangePrice={(product, delta) => void productsApi.changePrice(product, delta)}
            onSetPrice={(product, next) => void productsApi.setPrice(product, next)}
            onEdit={openEdit}
            onNew={openNew}
            onImportCatalog={() => setCatalogImportOpen(true)}
            onTogglePin={(product) => void productsApi.togglePin(product)}
            onDelete={(product) => {
              void productsApi.remove(product).then((error) => {
                if (error) window.alert(error);
              });
            }}
            onReorderProducts={productsApi.reorderProductsLocal}
            onCommitProductOrder={productsApi.commitProductOrder}
            orderSaving={productsApi.orderSaving}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={selectCategory}
            onUnauthorized={expire}
            viewMode={stockViewPrefs.viewMode}
            onViewModeChange={stockViewPrefs.setViewMode}
            storefrontPreview={stockViewPrefs.storefrontPreview}
            onStorefrontPreviewChange={stockViewPrefs.setStorefrontPreview}
            stockContextTab={tab === "brouillons" ? "brouillons" : "produits"}
            onStockContextTabChange={selectTab}
            mobileContextSlot={
              <AdminStockMobileContextSelect
                tab={tab}
                categoryFilter={categoryFilter}
                onTabChange={selectTab}
                onCategoryChange={selectCategory}
              />
            }
            mobileToolbarSlot={
              <AdminStockPreviewToggle
                compact
                active={stockViewPrefs.storefrontPreview}
                onChange={stockViewPrefs.setStorefrontPreview}
              />
            }
            desktopToolbarSlot={
              <>
                <AdminStockPreviewToggle
                  active={stockViewPrefs.storefrontPreview}
                  onChange={stockViewPrefs.setStorefrontPreview}
                />
                {!stockViewPrefs.storefrontPreview ? (
                  <AdminStockViewToggle
                    mode={stockViewPrefs.viewMode}
                    onChange={stockViewPrefs.setViewMode}
                  />
                ) : null}
              </>
            }
          />
          </>
        ) : tab === "atelier" ? (
          <>
            <AdminActionToast toast={atelierApi.toast} onDismiss={atelierApi.dismissToast} />
            <AtelierCustomTab
              config={atelierApi.config}
              customized={atelierApi.customized}
              saving={atelierApi.saving}
              error={atelierApi.error}
              onSave={atelierApi.save}
            />
          </>
        ) : tab === "vitrine" ? (
          <>
            {vitrinePanel === "lookbook" ? (
              <AdminActionToast toast={lookbookApi.toast} onDismiss={lookbookApi.dismissToast} />
            ) : null}
            {vitrinePanel === "atelier" ? (
              <AdminActionToast toast={atelierApi.toast} onDismiss={atelierApi.dismissToast} />
            ) : null}
            <VitrinePublishTab
              lookbookSlides={lookbookApi.slides}
              onUnauthorized={expire}
              panel={vitrinePanel}
              onPanelChange={selectVitrinePanel}
              lookbookBusySlideId={lookbookApi.busySlideId}
              lookbookBatchImporting={lookbookApi.batchImporting}
              lookbookError={lookbookApi.error}
              onLookbookNew={() => setLookbookEditor({ slide: null })}
              onLookbookEdit={(slide) => setLookbookEditor({ slide })}
              onLookbookReorderDrop={(fromIndex, toIndex) => {
                void lookbookApi.reorderDrop(fromIndex, toIndex).then((err) => {
                  if (err) lookbookApi.setError(err);
                });
              }}
              onLookbookImportBatch={(files) => {
                void lookbookApi.importBatch(files).then((err) => {
                  if (err) lookbookApi.setError(err);
                });
              }}
              onLookbookDelete={(slide) => {
                void handleDeleteLookbookSlide(slide);
              }}
              lookbookFocusListNumber={lookbookFocusListNumber}
              lookbookHighlightSlideId={lookbookHighlightSlideId}
              atelierConfig={atelierApi.config}
              atelierCustomized={atelierApi.customized}
              atelierSaving={atelierApi.saving}
              atelierError={atelierApi.error}
              onAtelierSave={atelierApi.save}
            />
          </>
        ) : tab === "promos" ? (
          <PromoCodesTab />
        ) : tab === "commandes" ? (
          <OrdersTab
            orders={paypalOrders}
            busyOrderId={ordersApi.busyOrderId}
            error={ordersApi.orderError}
            onCycleStatus={(order) => void ordersApi.cycleStatus(order)}
            onSetStatus={(order, status) => void ordersApi.setStatus(order, status)}
            onSaveTracking={(order, tracking) => void ordersApi.saveTracking(order, tracking)}
            onResolveReview={(order, reason) => void ordersApi.resolveReview(order, reason)}
            onResendConfirmation={(order) => void ordersApi.resendConfirmation(order)}
          />
        ) : (
          <p className="text-sm text-white/50">Section inconnue.</p>
        )}
      </div>
      {showWorkflowBanner && workflowPhase ? (
        <AdminGridWorkflowBanner
          phase={workflowPhase}
          orderSaving={productsApi.orderSaving}
          publishSaving={productsApi.publishSaving}
          draftCount={visibleDraftIds.length}
          orderError={productsApi.stockError}
          onReset={productsApi.discardProductOrder}
          onValidateGrid={() => void productsApi.saveProductOrder()}
          onPublishSelection={() => void productsApi.publishSelectionLive(visibleDraftIds)}
        />
      ) : null}
    </div>
  );
}
