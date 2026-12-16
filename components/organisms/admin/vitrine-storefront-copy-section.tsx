"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CATALOG_FILTERS } from "@/lib/catalog-category";
import { HeritageChronologyCopyEditor } from "@/components/molecules/shop/heritage-chronology-copy-editor";
import { HeritageDetailBlockEditor } from "@/components/molecules/shop/heritage-detail-block-editor";
import { prepareAndUploadAdminImage } from "@/lib/client/admin-media-upload";
import { R2_VITRINE_HERITAGE_DETAIL_FOLDER } from "@/lib/client/admin-upload-image";
import {
  DEFAULT_SHOP_STOREFRONT_COPY,
  STOREFRONT_COPY_LIMITS,
  type ShopStorefrontCopyConfig,
  type ShopStorefrontHeritageDetailBlock,
} from "@/lib/shop-storefront-copy";
import { EDITORIAL_BANNER_IDS } from "@/lib/editorial-banner-storefront-defaults";
import { EditorialBannerCopyFields } from "@/components/molecules/shop/editorial-banner-copy-fields";
import { AdminCrmBlockSubmit } from "@/components/atoms/admin/admin-crm-block-submit";
import {
  ADMIN_CRM_GLASS_PANEL,
  ADMIN_CRM_SUBMIT_BTN,
  ADMIN_CRM_VITRINE_RESET_BTN,
} from "@/components/organisms/admin/admin-crm-field-styles";
import { useAdminUploadGuard } from "@/components/organisms/admin/hooks/use-admin-upload-guard";
import { invalidateShopStorefrontCopyCache } from "@/hooks/shop-storefront-copy-context";

export type VitrineStorefrontCopyScope = "catalog-footer" | "origine" | "entre-photos";

type Props = {
  scope?: VitrineStorefrontCopyScope;
  onUnauthorized: () => void;
  resetVersion?: number;
  onDirtyChange?: (dirty: boolean) => void;
};

function copyScopeSlice(config: ShopStorefrontCopyConfig, scope: VitrineStorefrontCopyScope): unknown {
  switch (scope) {
    case "catalog-footer":
      return { catalog: config.catalog, footer: config.footer };
    case "origine":
      return {
        heritagePreview: config.heritagePreview,
        heritageChronology: config.heritageChronology,
        heritageDetails: config.heritageDetails,
      };
    case "entre-photos":
      return { editorialBanners: config.editorialBanners };
    default:
      return config;
  }
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="text-[9px] tabular-nums text-white/35">
      {value.length}/{max}
    </span>
  );
}

function copySnapshot(config: ShopStorefrontCopyConfig): ShopStorefrontCopyConfig {
  return {
    catalog: { ...config.catalog },
    heritagePreview: { ...config.heritagePreview },
    heritageChronology: config.heritageChronology.map((milestone) => ({ ...milestone })),
    heritageDetails: {
      philosophy: { ...config.heritageDetails.philosophy },
      founder: { ...config.heritageDetails.founder },
    },
    editorialBanners: {
      dingry: { ...config.editorialBanners.dingry },
      rockTheStreet: { ...config.editorialBanners.rockTheStreet },
      fyma: { ...config.editorialBanners.fyma },
    },
    footer: { ...config.footer },
  };
}

export function VitrineStorefrontCopySection({
  scope = "catalog-footer",
  onUnauthorized,
  resetVersion = 0,
  onDirtyChange,
}: Props) {
  const [baseline, setBaseline] = useState<ShopStorefrontCopyConfig>(DEFAULT_SHOP_STOREFRONT_COPY);
  const [draft, setDraft] = useState<ShopStorefrontCopyConfig>(DEFAULT_SHOP_STOREFRONT_COPY);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [uploadingDetail, setUploadingDetail] = useState<"philosophy" | "founder" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useAdminUploadGuard(uploadingDetail !== null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/shop/storefront-copy", { cache: "no-store", credentials: "include" })
      .then(async (response) => {
        if (response.status === 401) {
          onUnauthorized();
          return;
        }
        if (!response.ok) return;
        const payload = (await response.json()) as { copy?: ShopStorefrontCopyConfig };
        if (!cancelled && payload.copy) {
          const snap = copySnapshot(payload.copy);
          setBaseline(snap);
          setDraft(snap);
        }
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [onUnauthorized]);

  const dirty =
    loaded &&
    JSON.stringify(copyScopeSlice(draft, scope)) !== JSON.stringify(copyScopeSlice(baseline, scope));

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange, scope]);

  useEffect(() => {
    if (resetVersion < 1) return;
    setDraft(copySnapshot(baseline));
    setStatus("idle");
  }, [resetVersion, baseline]);

  function discardChanges() {
    setDraft(copySnapshot(baseline));
    setStatus("idle");
  }

  async function resetToFactory() {
    if (status === "saving") return;
    if (
      !window.confirm(
        "Réinitialiser tous les textes boutique (menu, Origines, bandeaux marques, footer) sur les textes d’origine ?",
      )
    ) {
      return;
    }
    const factory = copySnapshot(DEFAULT_SHOP_STOREFRONT_COPY);
    setStatus("saving");
    try {
      const response = await fetch("/api/admin/shop/storefront-copy", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify(factory),
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        setStatus("error");
        return;
      }
      const payload = (await response.json()) as { copy?: ShopStorefrontCopyConfig };
      if (payload.copy) {
        const snap = copySnapshot(payload.copy);
        setBaseline(snap);
        setDraft(snap);
      }
      invalidateShopStorefrontCopyCache();
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  function patchHeritageDetail(
    block: "philosophy" | "founder",
    patch: Partial<ShopStorefrontHeritageDetailBlock>,
  ) {
    setDraft((prev) => ({
      ...prev,
      heritageDetails: {
        ...prev.heritageDetails,
        [block]: { ...prev.heritageDetails[block], ...patch },
      },
    }));
  }

  async function uploadHeritageDetailImage(block: "philosophy" | "founder", file: File) {
    setUploadError(null);
    setUploadingDetail(block);
    const result = await prepareAndUploadAdminImage(file, {
      folder: R2_VITRINE_HERITAGE_DETAIL_FOLDER,
      heritageDetailImage: true,
    });
    setUploadingDetail(null);
    if (!result.ok) {
      setUploadError(result.error);
      return;
    }
    const url = result.uploaded?.url?.trim() ?? "";
    if (url) {
      patchHeritageDetail(block, { imageUrl: url });
      return;
    }
    setUploadError(
      result.file
        ? "Stockage distant indisponible — réessaie dans quelques minutes."
        : "Upload impossible — réessaie.",
    );
  }

  async function publish() {
    setStatus("saving");
    try {
      const response = await fetch("/api/admin/shop/storefront-copy", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify(draft),
      });
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        setStatus("error");
        return;
      }
      const payload = (await response.json()) as { copy?: ShopStorefrontCopyConfig };
      if (payload.copy) {
        const snap = copySnapshot(payload.copy);
        setBaseline(snap);
        setDraft(snap);
      }
      invalidateShopStorefrontCopyCache();
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  const publishDisabled = !dirty || status === "saving";
  const publishBusy = status === "saving";

  function blockPublishCta() {
    return (
      <AdminCrmBlockSubmit
        type="button"
        disabled={publishDisabled}
        busy={publishBusy}
        label="Mettre en ligne"
        busyLabel="Publication…"
        onClick={() => void publish()}
      />
    );
  }

  if (!loaded) {
    return <p className="text-sm text-white/40">Chargement des textes…</p>;
  }

  const scopeHeader =
    scope === "origine"
      ? {
          title: "Origine · textes & visuels",
          body: "Page Origines et bandeau d’accueil : accroche, frise chronologique, cartes détaillées (crayons vitrine).",
        }
      : scope === "entre-photos"
        ? {
            title: "Entre photos · bandeaux éditoriaux",
            body: "Textes des trois bandeaux marques entre les visuels (DINGRY, Rock The Street, FYMA) — comme sur la vitrine.",
          }
        : {
            title: "Textes boutique · menu & footer",
            body: "Libellés du menu collection et colonnes du pied de page.",
          };

  return (
    <section className={`${ADMIN_CRM_GLASS_PANEL} space-y-8`}>
      <header className="border-b border-white/[0.08] pb-4">
        <p className="text-[10px] uppercase tracking-[0.22em] text-white/70">{scopeHeader.title}</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/50">{scopeHeader.body}</p>
      </header>

      {scope === "catalog-footer" ? (
      <div className="space-y-4">
        <h4 className="text-[10px] uppercase tracking-[0.18em] text-white/45">Menu collection</h4>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOG_FILTERS.map((filter) => (
            <label key={filter} className="block">
              <span className="mb-1 flex justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-white/40">
                {filter}
                <CharCount value={draft.catalog[filter] ?? ""} max={STOREFRONT_COPY_LIMITS.catalogLabel} />
              </span>
              <input
                type="text"
                maxLength={STOREFRONT_COPY_LIMITS.catalogLabel}
                value={draft.catalog[filter] ?? ""}
                className="w-full rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white"
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    catalog: { ...prev.catalog, [filter]: event.target.value },
                  }))
                }
              />
            </label>
          ))}
        </div>
        {blockPublishCta()}
      </div>
      ) : null}

      {scope === "origine" ? (
      <div className="space-y-4">
        <h4 className="text-[10px] uppercase tracking-[0.18em] text-white/45">Bloc Origines (bandeau accueil)</h4>
        <p className="max-w-2xl text-xs leading-relaxed text-white/45">
          Titre, accroche et libellé du bouton du bandeau portrait sur la vitrine.
        </p>
        <CopyFieldsGrid className="grid gap-3 lg:grid-cols-2">
          {(
            [
              ["bandTitle", "Titre", STOREFRONT_COPY_LIMITS.heritageBandTitle, false],
              ["bandTeaser", "Texte d'accroche", STOREFRONT_COPY_LIMITS.heritageBandTeaser, true],
              ["bandCta", "Bouton", STOREFRONT_COPY_LIMITS.heritageCta, false],
            ] as const
          ).map(([key, label, max, multiline]) => (
            <label key={key} className="block">
              <span className="mb-1 flex justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-white/40">
                {label}
                <CharCount value={draft.heritagePreview[key]} max={max} />
              </span>
              {multiline ? (
                <textarea
                  rows={3}
                  maxLength={max}
                  value={draft.heritagePreview[key]}
                  className="w-full resize-y rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white"
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      heritagePreview: { ...prev.heritagePreview, [key]: event.target.value },
                    }))
                  }
                />
              ) : (
                <input
                  type="text"
                  maxLength={max}
                  value={draft.heritagePreview[key]}
                  className="w-full rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white"
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      heritagePreview: { ...prev.heritagePreview, [key]: event.target.value },
                    }))
                  }
                />
              )}
            </label>
          ))}
        </CopyFieldsGrid>
        {blockPublishCta()}
      </div>
      ) : null}

      {scope === "entre-photos" ? (
      <div className="space-y-6">
        <h4 className="text-[10px] uppercase tracking-[0.18em] text-white/45">Bandeaux marques (DINGRY · RTS · FYMA)</h4>
        <p className="max-w-2xl text-xs leading-relaxed text-white/45">
          Titres et textes des trois sections éditoriales — comme le crayon doré sur chaque bandeau en preview admin.
        </p>
        <div className="grid gap-8">
          {EDITORIAL_BANNER_IDS.map((bannerId) => (
            <EditorialBannerCopyFields
              key={bannerId}
              bannerId={bannerId}
              block={draft.editorialBanners[bannerId]}
              fieldClassName="w-full rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white"
              onChange={(patch) =>
                setDraft((prev) => ({
                  ...prev,
                  editorialBanners: {
                    ...prev.editorialBanners,
                    [bannerId]: { ...prev.editorialBanners[bannerId], ...patch },
                  },
                }))
              }
            />
          ))}
        </div>
        {blockPublishCta()}
      </div>
      ) : null}

      {scope === "origine" ? (
      <div className="space-y-4">
        <h4 className="text-[10px] uppercase tracking-[0.18em] text-white/45">
          Origines · frise « Parcours en quelques dates »
        </h4>
        <p className="max-w-2xl text-xs leading-relaxed text-white/45">
          Années et libellés sous les bandeaux (scroll horizontal sur mobile). Retours à la ligne autorisés dans les
          libellés.
        </p>
        <HeritageChronologyCopyEditor
          milestones={draft.heritageChronology}
          fieldClassName="w-full rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white"
          onChange={(heritageChronology) => setDraft((prev) => ({ ...prev, heritageChronology }))}
        />
        {blockPublishCta()}
      </div>
      ) : null}

      {scope === "origine" ? (
      <div className="space-y-4">
        <h4 className="text-[10px] uppercase tracking-[0.18em] text-white/45">
          Origines · cartes détaillées (après « Lire plus »)
        </h4>
        <p className="max-w-2xl text-xs leading-relaxed text-white/45">
          Titres, textes longs et visuels des deux cartes. Format portrait conseillé (3:4).
        </p>
        <div className="grid gap-5 lg:grid-cols-2">
          <HeritageDetailBlockEditor
            label="Philosophie · luxe & attitude"
            block={draft.heritageDetails.philosophy}
            uploading={uploadingDetail === "philosophy"}
            uploadError={uploadingDetail === null ? uploadError : null}
            onChange={(patch) => patchHeritageDetail("philosophy", patch)}
            onFile={(file) => void uploadHeritageDetailImage("philosophy", file)}
          />
          <HeritageDetailBlockEditor
            label="Fondateur · Sully Sefil"
            block={draft.heritageDetails.founder}
            uploading={uploadingDetail === "founder"}
            uploadError={uploadingDetail === null ? uploadError : null}
            onChange={(patch) => patchHeritageDetail("founder", patch)}
            onFile={(file) => void uploadHeritageDetailImage("founder", file)}
          />
        </div>
        {blockPublishCta()}
      </div>
      ) : null}

      {scope === "catalog-footer" ? (
      <div className="space-y-4">
        <h4 className="text-[10px] uppercase tracking-[0.18em] text-white/45">Footer</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["manifesto", "Accroche logo", STOREFRONT_COPY_LIMITS.footerManifesto],
              ["brandColumn", "Colonne marque", STOREFRONT_COPY_LIMITS.footerColumn],
              ["boutiqueColumn", "Colonne boutique", STOREFRONT_COPY_LIMITS.footerColumn],
              ["legalColumn", "Colonne légal", STOREFRONT_COPY_LIMITS.footerColumn],
            ] as const
          ).map(([key, label, max]) => (
            <label key={key} className="block">
              <span className="mb-1 flex justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-white/40">
                {label}
                <CharCount value={draft.footer[key]} max={max} />
              </span>
              <input
                type="text"
                maxLength={max}
                value={draft.footer[key]}
                className="w-full rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white"
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, [key]: event.target.value },
                  }))
                }
              />
            </label>
          ))}
        </div>
        {blockPublishCta()}
      </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={status === "saving"}
          onClick={() => void resetToFactory()}
          className={ADMIN_CRM_VITRINE_RESET_BTN}
        >
          Réinitialiser
        </button>
        <button
          type="button"
          disabled={!dirty || status === "saving"}
          onClick={discardChanges}
          className="h-10 rounded-full border border-white/20 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65 transition hover:border-white/35 hover:text-white disabled:opacity-35"
        >
          Annuler
        </button>
        <button
          type="button"
          disabled={publishDisabled}
          onClick={() => void publish()}
          className={ADMIN_CRM_SUBMIT_BTN}
        >
          {publishBusy ? "Publication…" : "Mettre en ligne"}
        </button>
        {status === "saved" ? (
          <span className="text-[10px] uppercase tracking-[0.14em] text-emerald-400/90">Vitrine à jour</span>
        ) : null}
        {status === "error" ? (
          <span className="text-[10px] uppercase tracking-[0.14em] text-red-400/90">Échec — réessaie</span>
        ) : null}
      </div>
    </section>
  );
}

function CopyFieldsGrid({ className = "", children }: { className?: string; children?: ReactNode }) {
  return <div className={className}>{children}</div>;
}