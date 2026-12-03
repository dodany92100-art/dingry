"use client";

import { useEffect, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";
import { CATALOG_FILTERS } from "@/lib/catalog-category";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import { EditorialBannerCopyFields } from "@/components/molecules/shop/editorial-banner-copy-fields";
import { HeritageDetailBlockEditor } from "@/components/molecules/shop/heritage-detail-block-editor";
import { prepareAndUploadAdminImage } from "@/lib/client/admin-media-upload";
import { R2_VITRINE_HERITAGE_DETAIL_FOLDER } from "@/lib/client/admin-upload-image";
import {
  STOREFRONT_COPY_LIMITS,
  type ShopStorefrontCopyConfig,
  type ShopStorefrontHeritageDetailBlock,
} from "@/lib/shop-storefront-copy";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";

const VITRINE_HERITAGE_FIELD_CLASS =
  "w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white";

type PanelMode = "catalog" | "heritage" | "footer" | "editorial";

export const ADMIN_STOREFRONT_PENCIL_BTN_CLASS =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/70 text-[#c9a227] shadow-[0_0_0_1px_rgb(0_0_0/0.35)] transition-colors hover:border-[#c9a227]/75 hover:bg-black/85";

const MODE_TITLES: Record<Exclude<PanelMode, "editorial">, string> = {
  catalog: "Titres du menu collection",
  heritage: "Bloc Origines (accueil)",
  footer: "Textes du footer",
};

function editorialModeTitle(bannerId: EditorialBannerId): string {
  if (bannerId === "dingry") return "Bandeau DINGRY";
  if (bannerId === "rockTheStreet") return "Bandeau Rock The Street";
  return "Bandeau Fuck You Mon Amour";
}

type AdminStorefrontCopyPanelProps = {
  mode: PanelMode;
  editorialBannerId?: EditorialBannerId;
  className?: string;
};

export function AdminStorefrontCopyTrigger({
  mode,
  editorialBannerId,
  className = "",
  ariaLabel,
}: {
  mode: PanelMode;
  editorialBannerId?: EditorialBannerId;
  className?: string;
  ariaLabel?: string;
}) {
  const { adminAdjust } = useShopStorefrontCopy();
  const [open, setOpen] = useState(false);
  if (!adminAdjust) return null;
  if (mode === "editorial" && !editorialBannerId) return null;
  const defaultLabel =
    mode === "editorial" && editorialBannerId
      ? `Modifier ${editorialModeTitle(editorialBannerId)}`
      : `Modifier ${MODE_TITLES[mode as Exclude<PanelMode, "editorial">]}`;
  return (
    <>
      <button
        type="button"
        className={`${ADMIN_STOREFRONT_PENCIL_BTN_CLASS} ${className}`}
        aria-label={ariaLabel ?? defaultLabel}
        onClick={() => setOpen(true)}
      >
        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
      {open ? (
        <AdminStorefrontCopyPanel
          mode={mode}
          editorialBannerId={editorialBannerId}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="text-[9px] tabular-nums text-white/35">
      {value.length}/{max}
    </span>
  );
}

const STOREFRONT_COPY_OVERLAY_Z = 80;

function AdminStorefrontCopyPanel({
  mode,
  editorialBannerId,
  onClose,
}: AdminStorefrontCopyPanelProps & { onClose: () => void }) {
  const { copy, saveCopy, saving } = useShopStorefrontCopy();
  const [draft, setDraft] = useState<ShopStorefrontCopyConfig>(copy);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [portalReady, setPortalReady] = useState(false);
  const [uploadingDetail, setUploadingDetail] = useState<"philosophy" | "founder" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    setDraft(copy);
  }, [copy]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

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
    setStatus("idle");
    const patch: Partial<ShopStorefrontCopyConfig> =
      mode === "catalog"
        ? { catalog: draft.catalog }
        : mode === "heritage"
          ? { heritagePreview: draft.heritagePreview, heritageDetails: draft.heritageDetails }
          : mode === "editorial" && editorialBannerId
            ? ({
                editorialBanners: {
                  [editorialBannerId]: draft.editorialBanners[editorialBannerId],
                },
              } as Partial<ShopStorefrontCopyConfig>)
            : { footer: draft.footer };
    const ok = await saveCopy(patch);
    setStatus(ok ? "saved" : "error");
    if (ok) onClose();
  }

  const overlay = (
    <div
      className="fixed inset-0 flex items-end justify-center bg-black/70 p-4 sm:items-center"
      style={{ zIndex: STOREFRONT_COPY_OVERLAY_Z }}
      role="presentation"
      onClick={onClose}
    >
      <StorefrontCopyDialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="storefront-copy-title"
        className="dingry-sale-ui max-h-[min(88vh,640px)] w-full max-w-lg overflow-y-auto rounded-lg border border-[#c9a227]/35 bg-[#0a0a0a] p-4 shadow-2xl sm:p-5"
        onClick={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p id="storefront-copy-title" className="text-[10px] uppercase tracking-[0.2em] text-[#c9a227]">
              {mode === "editorial" && editorialBannerId
                ? editorialModeTitle(editorialBannerId)
                : MODE_TITLES[mode as Exclude<PanelMode, "editorial">]}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-white/45">
              Limites de caractères pour garder la mise en page.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center text-white/50 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {mode === "catalog" ? (
          <h3 className="grid gap-3">
            {CATALOG_FILTERS.map((filter) => (
              <label key={filter} className="block">
                <span className="mb-1 flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.14em] text-white/45">
                  {filter}
                  <CharCount value={draft.catalog[filter] ?? ""} max={STOREFRONT_COPY_LIMITS.catalogLabel} />
                </span>
                <input
                  type="text"
                  maxLength={STOREFRONT_COPY_LIMITS.catalogLabel}
                  value={draft.catalog[filter] ?? ""}
                  placeholder={copy.catalog[filter] ?? filter}
                  className="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      catalog: { ...prev.catalog, [filter]: event.target.value },
                    }))
                  }
                />
              </label>
            ))}
          </h3>
        ) : null}

        {mode === "heritage" ? (
          <div className="grid gap-3">
            <p className="text-[10px] leading-relaxed text-white/40">
              Bandeau portrait + accroche affichés sur l&apos;accueil (section Origines).
            </p>
            {(
              [
                ["bandTitle", "Titre", STOREFRONT_COPY_LIMITS.heritageBandTitle],
                ["bandTeaser", "Texte d'accroche", STOREFRONT_COPY_LIMITS.heritageBandTeaser],
                ["bandCta", "Bouton", STOREFRONT_COPY_LIMITS.heritageCta],
              ] as const
            ).map(([key, label, max]) => (
              <label key={key} className="block">
                <span className="mb-1 flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.14em] text-white/45">
                  {label}
                  <CharCount value={draft.heritagePreview[key]} max={max} />
                </span>
                {max > 100 ? (
                  <textarea
                    rows={3}
                    maxLength={max}
                    value={draft.heritagePreview[key]}
                    className="w-full resize-y border border-white/15 bg-black/50 px-3 py-2 text-sm leading-relaxed text-white"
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
                    className="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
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
            <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-white/40">Cartes détaillées</p>
            <HeritageDetailBlockEditor
              label="Philosophie"
              block={draft.heritageDetails.philosophy}
              uploading={uploadingDetail === "philosophy"}
              uploadError={uploadingDetail === null ? uploadError : null}
              fieldClassName={VITRINE_HERITAGE_FIELD_CLASS}
              onChange={(patch) => patchHeritageDetail("philosophy", patch)}
              onFile={(file) => void uploadHeritageDetailImage("philosophy", file)}
            />
            <HeritageDetailBlockEditor
              label="Fondateur"
              block={draft.heritageDetails.founder}
              uploading={uploadingDetail === "founder"}
              uploadError={uploadingDetail === null ? uploadError : null}
              fieldClassName={VITRINE_HERITAGE_FIELD_CLASS}
              onChange={(patch) => patchHeritageDetail("founder", patch)}
              onFile={(file) => void uploadHeritageDetailImage("founder", file)}
            />
          </div>
        ) : null}

        {mode === "editorial" && editorialBannerId ? (
          <EditorialBannerCopyFields
            bannerId={editorialBannerId}
            block={draft.editorialBanners[editorialBannerId]}
            fieldClassName="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
            onChange={(patch) =>
              setDraft((prev) => ({
                ...prev,
                editorialBanners: {
                  ...prev.editorialBanners,
                  [editorialBannerId]: { ...prev.editorialBanners[editorialBannerId], ...patch },
                },
              }))
            }
          />
        ) : null}

        {mode === "footer" ? (
          <div className="grid gap-3">
            {(
              [
                ["manifesto", "Accroche sous le logo", STOREFRONT_COPY_LIMITS.footerManifesto],
                ["brandColumn", "Colonne La marque", STOREFRONT_COPY_LIMITS.footerColumn],
                ["boutiqueColumn", "Colonne Boutique", STOREFRONT_COPY_LIMITS.footerColumn],
                ["legalColumn", "Colonne Légal", STOREFRONT_COPY_LIMITS.footerColumn],
              ] as const
            ).map(([key, label, max]) => (
              <label key={key} className="block">
                <span className="mb-1 flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.14em] text-white/45">
                  {label}
                  <CharCount value={draft.footer[key]} max={max} />
                </span>
                <input
                  type="text"
                  maxLength={max}
                  value={draft.footer[key]}
                  className="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white"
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
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void publish()}
            className="h-10 min-w-28 border border-[#c9a227]/70 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c9a227] disabled:opacity-40"
          >
            {saving ? "Publication…" : "Mettre en ligne"}
          </button>
          {status === "error" ? (
            <span className="text-[10px] uppercase tracking-[0.12em] text-red-400">Échec</span>
          ) : null}
        </div>
      </StorefrontCopyDialog>
    </div>
  );

  if (!portalReady) return null;
  return createPortal(overlay, document.body);
}

function StorefrontCopyDialog({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { children?: ReactNode }) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}