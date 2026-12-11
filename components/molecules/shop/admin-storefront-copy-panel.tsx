"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type SetStateAction,
} from "react";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";
import { CATALOG_FILTERS, type CatalogFilter } from "@/lib/catalog-category";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import { EditorialBannerCopyFields } from "@/components/molecules/shop/editorial-banner-copy-fields";
import { HeritageChronologyCopyEditor } from "@/components/molecules/shop/heritage-chronology-copy-editor";
import { HeritageDetailBlockEditor } from "@/components/molecules/shop/heritage-detail-block-editor";
import { prepareAndUploadAdminImage } from "@/lib/client/admin-media-upload";
import { R2_VITRINE_HERITAGE_DETAIL_FOLDER } from "@/lib/client/admin-upload-image";
import {
  STOREFRONT_COPY_LIMITS,
  type ShopStorefrontCopyConfig,
  type ShopStorefrontHeritageDetailBlock,
} from "@/lib/shop-storefront-copy";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";
import {
  BannerAdminSmartModuleShell,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import tuneStyles from "@/components/molecules/shop/banner-admin-smart-tune-panel.module.css";
import { useAdminPanelDrag } from "@/hooks/use-admin-panel-drag";

const VITRINE_HERITAGE_FIELD_CLASS =
  "w-full border border-white/15 bg-black/50 px-3 py-2 text-sm text-white";

type PanelMode = "catalog" | "heritage" | "footer" | "editorial";

export const ADMIN_STOREFRONT_PENCIL_BTN_CLASS =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/70 text-[#c9a227] shadow-[0_0_0_1px_rgb(0_0_0/0.35)] transition-colors hover:border-[#c9a227]/75 hover:bg-black/85";

/** Boutons admin vitrine (texte + réglages) · empilés proprement sur mobile. */
export function AdminStorefrontSectionTools({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("dingry-admin-storefront-tools", className)}>{children}</div>
  );
}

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
  const [draft, setDraftState] = useState<ShopStorefrontCopyConfig>(copy);
  const draftDirtyRef = useRef(false);
  const setDraft = useCallback<Dispatch<SetStateAction<ShopStorefrontCopyConfig>>>(
    (update) => {
      draftDirtyRef.current = true;
      setDraftState(update);
    },
    [],
  );
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const [uploadingDetail, setUploadingDetail] = useState<"philosophy" | "founder" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [catalogField, setCatalogField] = useState<CatalogFilter>("all");
  const [heritageBandField, setHeritageBandField] = useState<
    "bandTitle" | "bandTeaser" | "bandCta"
  >("bandTitle");
  const [footerField, setFooterField] = useState<
    "manifesto" | "brandColumn" | "boutiqueColumn" | "legalColumn"
  >("manifesto");

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    draftDirtyRef.current = false;
    setDraftState(copy);
  }, [mode, editorialBannerId]);

  useEffect(() => {
    if (!draftDirtyRef.current) {
      setDraftState(copy);
    }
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

  const copyDragKey =
    mode === "editorial" && editorialBannerId
      ? `storefront-copy-editorial-${editorialBannerId}`
      : `storefront-copy-${mode}`;
  const { panelStyle: copyPanelStyle, pointerProps: copyDragHandleProps } =
    useAdminPanelDrag(copyDragKey);

  async function publish() {
    setStatus("idle");
    setSaveError(null);
    const patch: Partial<ShopStorefrontCopyConfig> =
      mode === "catalog"
        ? { catalog: draft.catalog }
        : mode === "heritage"
          ? {
              heritagePreview: draft.heritagePreview,
              heritageDetails: draft.heritageDetails,
              heritageChronology: draft.heritageChronology,
            }
          : mode === "editorial" && editorialBannerId
            ? ({
                editorialBanners: {
                  [editorialBannerId]: draft.editorialBanners[editorialBannerId],
                },
              } as Partial<ShopStorefrontCopyConfig>)
            : { footer: draft.footer };
    const result = await saveCopy(patch);
    if (result.ok) {
      setStatus("saved");
      onClose();
      return;
    }
    setSaveError(result.error);
    setStatus("error");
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
        className="dingry-sale-ui dingry-admin-draggable-panel max-h-[min(88vh,640px)] w-full max-w-lg overflow-y-auto rounded-lg border border-[#c9a227]/35 bg-[#0a0a0a] p-4 shadow-2xl sm:p-5"
        style={copyPanelStyle}
        onClick={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div
            className="dingry-admin-draggable-panel__handle min-w-0 flex-1"
            {...copyDragHandleProps}
          >
            <p id="storefront-copy-title" className="text-[10px] uppercase tracking-[0.2em] text-[#c9a227]">
              <span className="dingry-admin-draggable-panel__grip mr-1.5" aria-hidden>
                ⠿
              </span>
              {mode === "editorial" && editorialBannerId
                ? editorialModeTitle(editorialBannerId)
                : MODE_TITLES[mode as Exclude<PanelMode, "editorial">]}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-white/45">
              {mode === "heritage"
                ? "Plafonds souples — la colonne Origines s’adapte en hauteur."
                : "Glisser l’en-tête pour déplacer · limites de caractères."}
            </p>
          </div>
          <button
            type="button"
            data-admin-no-drag
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center text-white/50 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {mode === "catalog" ? (
          <BannerAdminSmartModuleShell
            hint="Choisissez un filtre du menu · un champ à la fois."
            tabs={CATALOG_FILTERS.map((filter) => ({ id: filter, label: filter }))}
            activeId={catalogField}
            onSelect={(id) => setCatalogField(id as CatalogFilter)}
            className="border-0 bg-transparent p-0"
          >
            <label className={tuneStyles.label}>
              <span className="flex w-full items-center justify-between gap-2">
                {catalogField}
                <CharCount
                  value={draft.catalog[catalogField] ?? ""}
                  max={STOREFRONT_COPY_LIMITS.catalogLabel}
                />
              </span>
              <input
                type="text"
                maxLength={STOREFRONT_COPY_LIMITS.catalogLabel}
                value={draft.catalog[catalogField] ?? ""}
                placeholder={copy.catalog[catalogField] ?? catalogField}
                className="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm font-normal normal-case tracking-normal text-white"
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    catalog: { ...prev.catalog, [catalogField]: event.target.value },
                  }))
                }
              />
            </label>
          </BannerAdminSmartModuleShell>
        ) : null}

        {mode === "heritage" ? (
          <div className="grid gap-3">
            <BannerAdminSmartModuleShell
              hint="Bandeau Origines · choisissez un module texte."
              tabs={[
                { id: "bandTitle", label: "Titre" },
                { id: "bandTeaser", label: "Accroche" },
                { id: "bandCta", label: "Bouton" },
              ]}
              activeId={heritageBandField}
              onSelect={(id) =>
                setHeritageBandField(id as "bandTitle" | "bandTeaser" | "bandCta")
              }
              className="border-0 bg-transparent p-0"
            >
              {(() => {
                const heritageFieldMeta: Record<
                  typeof heritageBandField,
                  { label: string; max: number }
                > = {
                  bandTitle: { label: "Titre", max: STOREFRONT_COPY_LIMITS.heritageBandTitle },
                  bandTeaser: {
                    label: "Texte d'accroche",
                    max: STOREFRONT_COPY_LIMITS.heritageBandTeaser,
                  },
                  bandCta: { label: "Bouton", max: STOREFRONT_COPY_LIMITS.heritageCta },
                };
                const { label, max } = heritageFieldMeta[heritageBandField];
                const value = draft.heritagePreview[heritageBandField];
                return (
                  <label className={tuneStyles.label}>
                    <span className="flex w-full items-center justify-between gap-2">
                      {label}
                      <CharCount value={value} max={max} />
                    </span>
                    {max > 100 ? (
                      <textarea
                        rows={heritageBandField === "bandTeaser" ? 6 : 4}
                        maxLength={max}
                        value={value}
                        className="w-full resize-y border border-white/15 bg-black/50 px-3 py-2 text-sm font-normal normal-case leading-relaxed tracking-normal text-white"
                        onChange={(event) =>
                          setDraft((prev) => ({
                            ...prev,
                            heritagePreview: {
                              ...prev.heritagePreview,
                              [heritageBandField]: event.target.value,
                            },
                          }))
                        }
                      />
                    ) : (
                      <input
                        type="text"
                        maxLength={max}
                        value={value}
                        className="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm font-normal normal-case tracking-normal text-white"
                        onChange={(event) =>
                          setDraft((prev) => ({
                            ...prev,
                            heritagePreview: {
                              ...prev.heritagePreview,
                              [heritageBandField]: event.target.value,
                            },
                          }))
                        }
                      />
                    )}
                  </label>
                );
              })()}
            </BannerAdminSmartModuleShell>
            <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-white/40">
              Frise « Parcours en quelques dates »
            </p>
            <HeritageChronologyCopyEditor
              milestones={draft.heritageChronology}
              fieldClassName={VITRINE_HERITAGE_FIELD_CLASS}
              onChange={(heritageChronology) => setDraft((prev) => ({ ...prev, heritageChronology }))}
            />
            <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-white/40">Cartes détaillées</p>
            <HeritageDetailBlockEditor
              label="Philosophie"
              block={draft.heritageDetails.philosophy}
              uploading={uploadingDetail === "philosophy"}
              uploadError={uploadingDetail === null ? uploadError : null}
              fieldClassName={VITRINE_HERITAGE_FIELD_CLASS}
              bodyRows={16}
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
          <BannerAdminSmartModuleShell
            hint="Choisissez une zone du footer · un champ à la fois."
            tabs={[
              { id: "manifesto", label: "Accroche" },
              { id: "brandColumn", label: "Marque" },
              { id: "boutiqueColumn", label: "Boutique" },
              { id: "legalColumn", label: "Légal" },
            ]}
            activeId={footerField}
            onSelect={(id) =>
              setFooterField(
                id as "manifesto" | "brandColumn" | "boutiqueColumn" | "legalColumn",
              )
            }
            className="border-0 bg-transparent p-0"
          >
            {(() => {
              const footerFieldMeta: Record<
                typeof footerField,
                { label: string; max: number }
              > = {
                manifesto: {
                  label: "Accroche sous le logo",
                  max: STOREFRONT_COPY_LIMITS.footerManifesto,
                },
                brandColumn: {
                  label: "Colonne La marque",
                  max: STOREFRONT_COPY_LIMITS.footerColumn,
                },
                boutiqueColumn: {
                  label: "Colonne Boutique",
                  max: STOREFRONT_COPY_LIMITS.footerColumn,
                },
                legalColumn: {
                  label: "Colonne Légal",
                  max: STOREFRONT_COPY_LIMITS.footerColumn,
                },
              };
              const { label, max } = footerFieldMeta[footerField];
              return (
                <label className={tuneStyles.label}>
                  <span className="flex w-full items-center justify-between gap-2">
                    {label}
                    <CharCount value={draft.footer[footerField]} max={max} />
                  </span>
                  <input
                    type="text"
                    maxLength={max}
                    value={draft.footer[footerField]}
                    className="w-full border border-white/15 bg-black/50 px-3 py-2 text-sm font-normal normal-case tracking-normal text-white"
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, [footerField]: event.target.value },
                      }))
                    }
                  />
                </label>
              );
            })()}
          </BannerAdminSmartModuleShell>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void publish()}
            className="h-10 w-full bg-[#FF3D00] text-[11px] font-medium uppercase tracking-[0.2em] text-white transition hover:bg-[#ff5720] disabled:opacity-40 sm:w-auto sm:min-w-[14rem] sm:px-8"
          >
            {saving ? "Publication…" : "Mettre en ligne"}
          </button>
          {status === "error" ? (
            <span className="max-w-md text-[10px] leading-snug tracking-[0.06em] text-red-400">
              {saveError ?? "Échec — réessaie ou passe par le CRM."}
            </span>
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
  style,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { children?: ReactNode }) {
  return (
    <div className={className} style={style} {...rest}>
      {children}
    </div>
  );
}