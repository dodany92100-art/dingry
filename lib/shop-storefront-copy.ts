import { CATALOG_FILTER_LABEL, type CatalogCategory, type CatalogFilter } from "@/lib/catalog-category";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import {
  DEFAULT_SHOP_STOREFRONT_EDITORIAL_BANNERS,
  EDITORIAL_BANNER_IDS,
  type ShopStorefrontEditorialBannerFields,
  type ShopStorefrontEditorialBannersCopy,
} from "@/lib/editorial-banner-storefront-defaults";
import {
  DINGRY_HERITAGE_FOUNDER_SRC,
  DINGRY_HERITAGE_PHILOSOPHY_COVER_SRC,
} from "@/lib/dingry-brand";
import {
  DINGRY_HERITAGE_CHRONOLOGY,
  DINGRY_ORIGINES_BAND_CTA,
  DINGRY_ORIGINES_BAND_TEASER,
  DINGRY_ORIGINES_BAND_TITLE,
  DINGRY_ORIGINES_FOUNDER_BODY,
  DINGRY_ORIGINES_FOUNDER_TITLE,
  DINGRY_ORIGINES_PHILOSOPHY_BODY,
  DINGRY_ORIGINES_PHILOSOPHY_TITLE,
  type HeritageChronologyMilestone,
} from "@/lib/dingry-heritage-content";

export const STOREFRONT_COPY_LIMITS = {
  catalogLabel: 28,
  /** Titre bandeau Origines — retours à la ligne possibles en vitrine. */
  heritageBandTitle: 120,
  /** Accroche bandeau portrait Origines (mise en page fluide). */
  heritageBandTeaser: 720,
  heritageShort: 180,
  heritageBody: 480,
  footerManifesto: 40,
  footerColumn: 22,
  heritageCta: 56,
  heritageDetailTitle: 140,
  heritageDetailBody: 4000,
  heritageDetailImageUrl: 2048,
  heritageChronologyMaxItems: 24,
  heritageChronologyYear: 32,
  heritageChronologyLabel: 220,
  editorialTitle: 160,
  editorialLead: 96,
  editorialKicker: 64,
  editorialBody: 1200,
  editorialHook: 120,
  editorialSignOff: 64,
} as const;

export type ShopStorefrontCatalogCopy = Partial<Record<CatalogFilter, string>>;

/** Bandeau portrait Origines sur l’accueil vitrine (titre, accroche, CTA). */
export type ShopStorefrontHeritagePreviewCopy = {
  bandTitle: string;
  bandTeaser: string;
  bandCta: string;
};

export type ShopStorefrontHeritageDetailBlock = {
  title: string;
  body: string;
  imageUrl: string;
};

export type ShopStorefrontHeritageDetailsCopy = {
  philosophy: ShopStorefrontHeritageDetailBlock;
  founder: ShopStorefrontHeritageDetailBlock;
};

export type ShopStorefrontHeritageChronologyMilestone = HeritageChronologyMilestone;

export type ShopStorefrontFooterCopy = {
  manifesto: string;
  brandColumn: string;
  boutiqueColumn: string;
  legalColumn: string;
};

export type ShopStorefrontCopyConfig = {
  catalog: ShopStorefrontCatalogCopy;
  heritagePreview: ShopStorefrontHeritagePreviewCopy;
  /** Cartes repliables (philosophie + fondateur) après « Découvrir son histoire ». */
  heritageDetails: ShopStorefrontHeritageDetailsCopy;
  /** Frise « Parcours en quelques dates » sous le bandeau Origines. */
  heritageChronology: ShopStorefrontHeritageChronologyMilestone[];
  editorialBanners: ShopStorefrontEditorialBannersCopy;
  footer: ShopStorefrontFooterCopy;
};

export const DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS: ShopStorefrontHeritageDetailsCopy = {
  philosophy: {
    title: DINGRY_ORIGINES_PHILOSOPHY_TITLE,
    body: DINGRY_ORIGINES_PHILOSOPHY_BODY,
    imageUrl: "",
  },
  founder: {
    title: DINGRY_ORIGINES_FOUNDER_TITLE,
    body: DINGRY_ORIGINES_FOUNDER_BODY,
    imageUrl: DINGRY_HERITAGE_FOUNDER_SRC,
  },
};

export const DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW: ShopStorefrontHeritagePreviewCopy = {
  bandTitle: DINGRY_ORIGINES_BAND_TITLE,
  bandTeaser: DINGRY_ORIGINES_BAND_TEASER,
  bandCta: DINGRY_ORIGINES_BAND_CTA,
};

export const DEFAULT_SHOP_STOREFRONT_HERITAGE_CHRONOLOGY: ShopStorefrontHeritageChronologyMilestone[] =
  DINGRY_HERITAGE_CHRONOLOGY.map((milestone) => ({ ...milestone }));

export const DEFAULT_SHOP_STOREFRONT_FOOTER: ShopStorefrontFooterCopy = {
  manifesto: "LE LUXE EST DANS L'ATTITUDE",
  brandColumn: "La marque",
  boutiqueColumn: "Boutique",
  legalColumn: "Légal",
};

export const DEFAULT_SHOP_STOREFRONT_COPY: ShopStorefrontCopyConfig = {
  catalog: {},
  heritagePreview: DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW,
  heritageDetails: DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS,
  heritageChronology: DEFAULT_SHOP_STOREFRONT_HERITAGE_CHRONOLOGY.map((milestone) => ({ ...milestone })),
  editorialBanners: {
    dingry: { ...DEFAULT_SHOP_STOREFRONT_EDITORIAL_BANNERS.dingry },
    rockTheStreet: { ...DEFAULT_SHOP_STOREFRONT_EDITORIAL_BANNERS.rockTheStreet },
    fyma: { ...DEFAULT_SHOP_STOREFRONT_EDITORIAL_BANNERS.fyma },
  },
  footer: DEFAULT_SHOP_STOREFRONT_FOOTER,
};

export type { ShopStorefrontEditorialBannerFields, ShopStorefrontEditorialBannersCopy };

function clampText(value: unknown, max: number, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return fallback;
  if (trimmed.length <= max) return trimmed;
  return trimmed.slice(0, max).trimEnd();
}

function clampMultilineBody(value: unknown, max: number, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.length <= max) return trimmed;
  return trimmed.slice(0, max).trimEnd();
}

const LEGACY_HERITAGE_BAND_TEASER_MAX = 220;

const LEGACY_ORIGINES_BAND_TEASER =
  "Depuis nos premiers pas jusqu'à aujourd'hui, DINGRY incarne une vision singulière du streetwear de luxe. Une histoire de style, d'authenticité et d'indépendance. Plus qu'une marque, un état d'esprit transmis à travers chaque pièce.";

function normalizeBandTeaser(value: unknown, fallback: string): string {
  if (typeof value !== "string" || !value.trim()) return fallback;
  const trimmed = value.trim();
  if (trimmed === LEGACY_ORIGINES_BAND_TEASER) return fallback;
  const legacySlice = LEGACY_ORIGINES_BAND_TEASER.slice(0, LEGACY_HERITAGE_BAND_TEASER_MAX).trimEnd();
  if (trimmed === legacySlice) return fallback;
  return clampMultilineBody(trimmed, STOREFRONT_COPY_LIMITS.heritageBandTeaser, fallback);
}

function normalizeWhitespace(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** Texte visible sur la carte Origines « Vision & philosophie » (accroche + corps CRM). */
export function resolveOriginesPhilosophyCardText(
  preview: ShopStorefrontHeritagePreviewCopy,
  philosophy: ShopStorefrontHeritageDetailBlock,
): string {
  const teaser = preview.bandTeaser.trim();
  const body = philosophy.body.trim();
  const factoryTeaser = DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW.bandTeaser.trim();
  const factoryBody = DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS.philosophy.body.trim();

  if (body && body !== factoryBody && teaser === factoryTeaser) {
    return body;
  }
  if (teaser) return teaser;
  return body;
}

/** Suite du corps affichée après « Lire plus » (évite de dupliquer l’accroche). */
export function heritageDetailExpandedSuffix(previewShown: string, fullBody: string): string {
  const preview = previewShown.trim();
  const full = fullBody.trim();
  if (!full) return "";
  if (normalizeWhitespace(full) === normalizeWhitespace(preview)) return "";
  if (full.startsWith(preview)) {
    return full.slice(preview.length).trim();
  }
  return full;
}

function normalizeHeritageImageUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") || trimmed.startsWith("https://")) {
    return trimmed.slice(0, STOREFRONT_COPY_LIMITS.heritageDetailImageUrl);
  }
  return fallback;
}

const LEGACY_ORIGINES_PHILOSOPHY_TITLE = "Le luxe est dans l'attitude";

function normalizeHeritageDetailBlock(
  raw: unknown,
  defaults: ShopStorefrontHeritageDetailBlock,
  options?: { philosophy?: boolean },
): ShopStorefrontHeritageDetailBlock {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawTitle = typeof record.title === "string" ? record.title.trim() : "";
  const title =
    options?.philosophy && (rawTitle === LEGACY_ORIGINES_PHILOSOPHY_TITLE || !rawTitle)
      ? defaults.title
      : record.title;
  const rawBody = typeof record.body === "string" ? record.body.trim() : "";
  const body = record.body;
  const rawImage = typeof record.imageUrl === "string" ? record.imageUrl.trim() : "";
  const imageUrl =
    options?.philosophy && (rawImage === DINGRY_HERITAGE_PHILOSOPHY_COVER_SRC || !rawImage)
      ? defaults.imageUrl
      : record.imageUrl;
  return {
    title: clampText(title, STOREFRONT_COPY_LIMITS.heritageDetailTitle, defaults.title),
    body: clampMultilineBody(body, STOREFRONT_COPY_LIMITS.heritageDetailBody, defaults.body),
    imageUrl: normalizeHeritageImageUrl(imageUrl, defaults.imageUrl),
  };
}

function normalizeHeritageChronology(input: unknown): ShopStorefrontHeritageChronologyMilestone[] {
  const defaults = DEFAULT_SHOP_STOREFRONT_HERITAGE_CHRONOLOGY;
  if (!Array.isArray(input) || input.length === 0) {
    return defaults.map((milestone) => ({ ...milestone }));
  }
  const out: ShopStorefrontHeritageChronologyMilestone[] = [];
  for (const raw of input.slice(0, STOREFRONT_COPY_LIMITS.heritageChronologyMaxItems)) {
    if (!raw || typeof raw !== "object") continue;
    const record = raw as Record<string, unknown>;
    const year = clampText(record.year, STOREFRONT_COPY_LIMITS.heritageChronologyYear, "");
    const label = clampMultilineBody(record.label, STOREFRONT_COPY_LIMITS.heritageChronologyLabel, "").replace(
      /Direction artistique/g,
      "Direction Artistique",
    );
    if (!year || !label) continue;
    out.push({ year, label });
  }
  return out.length > 0 ? out : defaults.map((milestone) => ({ ...milestone }));
}

function normalizeHeritageDetails(input: unknown): ShopStorefrontHeritageDetailsCopy {
  const defaults = DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS;
  const record = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  return {
    philosophy: normalizeHeritageDetailBlock(record.philosophy, defaults.philosophy, { philosophy: true }),
    founder: normalizeHeritageDetailBlock(record.founder, defaults.founder),
  };
}

function normalizeEditorialBannerBlock(
  raw: unknown,
  defaults: ShopStorefrontEditorialBannerFields,
): ShopStorefrontEditorialBannerFields {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    title: clampMultilineBody(record.title, STOREFRONT_COPY_LIMITS.editorialTitle, defaults.title),
    lead: clampText(record.lead, STOREFRONT_COPY_LIMITS.editorialLead, defaults.lead),
    kickerRight: clampText(record.kickerRight, STOREFRONT_COPY_LIMITS.editorialKicker, defaults.kickerRight),
    bodyRight: clampMultilineBody(record.bodyRight, STOREFRONT_COPY_LIMITS.editorialBody, defaults.bodyRight),
    hookLeft: clampText(record.hookLeft, STOREFRONT_COPY_LIMITS.editorialHook, defaults.hookLeft),
    bodySignOff: clampText(record.bodySignOff, STOREFRONT_COPY_LIMITS.editorialSignOff, defaults.bodySignOff),
  };
}

function normalizeEditorialBanners(input: unknown): ShopStorefrontEditorialBannersCopy {
  const record = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const out = {} as ShopStorefrontEditorialBannersCopy;
  for (const id of EDITORIAL_BANNER_IDS) {
    const defaults = DEFAULT_SHOP_STOREFRONT_EDITORIAL_BANNERS[id];
    out[id] = normalizeEditorialBannerBlock(record[id], defaults);
  }
  return out;
}

export function editorialBannerCopyFor(
  config: ShopStorefrontCopyConfig,
  bannerId: EditorialBannerId,
): ShopStorefrontEditorialBannerFields {
  return config.editorialBanners[bannerId];
}

function normalizeCatalogCopy(input: unknown): ShopStorefrontCatalogCopy {
  if (!input || typeof input !== "object") return {};
  const record = input as Record<string, unknown>;
  const out: ShopStorefrontCatalogCopy = {};
  for (const key of Object.keys(CATALOG_FILTER_LABEL) as CatalogFilter[]) {
    const raw = record[key];
    if (typeof raw !== "string" || !raw.trim()) continue;
    out[key] = clampText(raw, STOREFRONT_COPY_LIMITS.catalogLabel, CATALOG_FILTER_LABEL[key]);
  }
  return out;
}

export function normalizeShopStorefrontCopy(input: unknown): ShopStorefrontCopyConfig {
  const base = DEFAULT_SHOP_STOREFRONT_COPY;
  if (!input || typeof input !== "object") {
    return {
      ...base,
      catalog: {},
      heritagePreview: { ...base.heritagePreview },
      heritageDetails: { ...base.heritageDetails, philosophy: { ...base.heritageDetails.philosophy }, founder: { ...base.heritageDetails.founder } },
      heritageChronology: base.heritageChronology.map((milestone) => ({ ...milestone })),
      editorialBanners: {
        dingry: { ...base.editorialBanners.dingry },
        rockTheStreet: { ...base.editorialBanners.rockTheStreet },
        fyma: { ...base.editorialBanners.fyma },
      },
      footer: { ...base.footer },
    };
  }
  const record = input as Record<string, unknown>;
  const heritageRaw = record.heritagePreview;
  const footerRaw = record.footer;
  const heritageDefaults = DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW;
  const footerDefaults = DEFAULT_SHOP_STOREFRONT_FOOTER;
  const heritageRecord =
    heritageRaw && typeof heritageRaw === "object" ? (heritageRaw as Record<string, unknown>) : {};
  const footerRecord = footerRaw && typeof footerRaw === "object" ? (footerRaw as Record<string, unknown>) : {};

  return {
    catalog: normalizeCatalogCopy(record.catalog),
    heritagePreview: {
      bandTitle: clampText(
        heritageRecord.bandTitle === "L'histoire d'une attitude"
          ? heritageDefaults.bandTitle
          : heritageRecord.bandTitle,
        STOREFRONT_COPY_LIMITS.heritageBandTitle,
        heritageDefaults.bandTitle,
      ),
      bandTeaser: normalizeBandTeaser(heritageRecord.bandTeaser, heritageDefaults.bandTeaser),
      bandCta: clampText(
        heritageRecord.bandCta,
        STOREFRONT_COPY_LIMITS.heritageCta,
        heritageDefaults.bandCta,
      ),
    },
    heritageDetails: normalizeHeritageDetails(record.heritageDetails),
    heritageChronology: normalizeHeritageChronology(record.heritageChronology),
    editorialBanners: normalizeEditorialBanners(record.editorialBanners),
    footer: {
      manifesto: clampText(
        footerRecord.manifesto,
        STOREFRONT_COPY_LIMITS.footerManifesto,
        footerDefaults.manifesto,
      ),
      brandColumn: clampText(
        footerRecord.brandColumn,
        STOREFRONT_COPY_LIMITS.footerColumn,
        footerDefaults.brandColumn,
      ),
      boutiqueColumn: clampText(
        footerRecord.boutiqueColumn,
        STOREFRONT_COPY_LIMITS.footerColumn,
        footerDefaults.boutiqueColumn,
      ),
      legalColumn: clampText(
        footerRecord.legalColumn,
        STOREFRONT_COPY_LIMITS.footerColumn,
        footerDefaults.legalColumn,
      ),
    },
  };
}

export function mergeShopStorefrontCopyPatch(
  current: ShopStorefrontCopyConfig,
  patch: unknown,
): ShopStorefrontCopyConfig {
  if (!patch || typeof patch !== "object") return normalizeShopStorefrontCopy(current);
  const record = patch as Record<string, unknown>;
  const nextCatalog = { ...current.catalog };
  if (record.catalog && typeof record.catalog === "object") {
    const catalogPatch = record.catalog as Record<string, unknown>;
    for (const key of Object.keys(catalogPatch) as CatalogFilter[]) {
      const raw = catalogPatch[key];
      if (typeof raw === "string" && raw.trim()) {
        nextCatalog[key] = clampText(raw, STOREFRONT_COPY_LIMITS.catalogLabel, CATALOG_FILTER_LABEL[key]);
      } else if (raw === "" || raw === null) {
        delete nextCatalog[key];
      }
    }
  }
  const heritageDetailsPatch =
    record.heritageDetails && typeof record.heritageDetails === "object"
      ? (record.heritageDetails as Record<string, unknown>)
      : null;
  const editorialPatch =
    record.editorialBanners && typeof record.editorialBanners === "object"
      ? (record.editorialBanners as Record<string, unknown>)
      : null;
  const nextEditorialBanners = { ...current.editorialBanners };
  if (editorialPatch) {
    for (const id of EDITORIAL_BANNER_IDS) {
      const blockPatch = editorialPatch[id];
      if (blockPatch && typeof blockPatch === "object") {
        nextEditorialBanners[id] = {
          ...current.editorialBanners[id],
          ...(blockPatch as Partial<ShopStorefrontEditorialBannerFields>),
        };
      }
    }
  }

  const heritageChronologyPatch = Array.isArray(record.heritageChronology)
    ? record.heritageChronology
    : current.heritageChronology;

  return normalizeShopStorefrontCopy({
    catalog: nextCatalog,
    heritagePreview: {
      ...current.heritagePreview,
      ...(record.heritagePreview && typeof record.heritagePreview === "object"
        ? record.heritagePreview
        : {}),
    },
    heritageDetails: heritageDetailsPatch
      ? {
          philosophy: {
            ...current.heritageDetails.philosophy,
            ...(heritageDetailsPatch.philosophy && typeof heritageDetailsPatch.philosophy === "object"
              ? heritageDetailsPatch.philosophy
              : {}),
          },
          founder: {
            ...current.heritageDetails.founder,
            ...(heritageDetailsPatch.founder && typeof heritageDetailsPatch.founder === "object"
              ? heritageDetailsPatch.founder
              : {}),
          },
        }
        : current.heritageDetails,
    heritageChronology: heritageChronologyPatch,
    editorialBanners: editorialPatch ? nextEditorialBanners : current.editorialBanners,
    footer: {
      ...current.footer,
      ...(record.footer && typeof record.footer === "object" ? record.footer : {}),
    },
  });
}

export function defaultCatalogLabelForCategory(
  category: CatalogCategory,
  localeLabel: (filter: CatalogFilter) => string,
): string {
  return localeLabel(category);
}