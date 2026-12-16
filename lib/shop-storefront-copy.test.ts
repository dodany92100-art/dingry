import { describe, expect, it } from "vitest";
import { CATALOG_FILTER_LABEL } from "@/lib/catalog-category";
import {
  DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS,
  DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW,
  heritageDetailExpandedSuffix,
  mergeShopStorefrontCopyPatch,
  normalizeShopStorefrontCopy,
  resolveOriginesPhilosophyCardText,
  STOREFRONT_COPY_LIMITS,
} from "@/lib/shop-storefront-copy";

describe("shop-storefront-copy", () => {
  it("tronque les libellés catalogue", () => {
    const next = normalizeShopStorefrontCopy({
      catalog: { hoodies: "x".repeat(40) },
    });
    expect(next.catalog.hoodies?.length).toBeLessThanOrEqual(STOREFRONT_COPY_LIMITS.catalogLabel);
  });

  it("fusionne un patch catalogue", () => {
    const base = normalizeShopStorefrontCopy(null);
    const merged = mergeShopStorefrontCopyPatch(base, {
      catalog: { all: "Capsule", hoodies: "Hoodie luxe" },
    });
    expect(merged.catalog.all).toBe("Capsule");
    expect(merged.catalog.hoodies).toBe("Hoodie luxe");
    expect(merged.catalog["t-shirts"]).toBeUndefined();
  });

  it("rétablit l’accroche Origines tronquée à 220 car. (ancien texte)", () => {
    const truncated =
      "Depuis nos premiers pas jusqu'à aujourd'hui, DINGRY incarne une vision singulière du streetwear de luxe. Une histoire de style, d'authenticité et d'indépendance. Plus qu'une marque, un état d'esprit transmis à travers ch";
    const next = normalizeShopStorefrontCopy({ heritagePreview: { bandTeaser: truncated } });
    expect(next.heritagePreview.bandTeaser).toContain("redéfinir la définition du luxe");
  });

  it("conserve une accroche Origines prolongée en fin de texte", () => {
    const extended = `${DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW.bandTeaser}\n\nPhrase de fin ajoutée en CRM.`;
    const next = normalizeShopStorefrontCopy({ heritagePreview: { bandTeaser: extended } });
    expect(next.heritagePreview.bandTeaser).toContain("Phrase de fin ajoutée en CRM.");
  });

  it("garde l’accroche sur la carte si seul le détail philosophie a été enrichi", () => {
    const body = `${DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS.philosophy.body}\n\nFin manquante rétablie.`;
    const text = resolveOriginesPhilosophyCardText(DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW, {
      ...DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS.philosophy,
      body,
    });
    expect(text).toBe(DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW.bandTeaser);
    const suffix = heritageDetailExpandedSuffix(text, body);
    expect(suffix).toContain("Fin manquante rétablie.");
  });

  it("réaffiche « Lire plus » si le corps CRM inclut l’accroche usine", () => {
    const teaser = DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW.bandTeaser;
    const body = `${teaser}\n\n${DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS.philosophy.body}`;
    const text = resolveOriginesPhilosophyCardText(DEFAULT_SHOP_STOREFRONT_HERITAGE_PREVIEW, {
      ...DEFAULT_SHOP_STOREFRONT_HERITAGE_DETAILS.philosophy,
      body,
    });
    expect(text).toBe(teaser);
    const suffix = heritageDetailExpandedSuffix(text, body);
    expect(suffix.length).toBeGreaterThan(40);
    expect(suffix).toContain("ATTITUDE BEFORE STATUS");
  });

  it("suffixe détail sans dupliquer l’aperçu carte", () => {
    const suffix = heritageDetailExpandedSuffix("Début.", "Début. Suite après.");
    expect(suffix).toBe("Suite après.");
  });

  it("conserve les défauts heritage", () => {
    const next = normalizeShopStorefrontCopy(null);
    expect(next.heritagePreview.bandTitle.length).toBeGreaterThan(3);
    expect(next.heritagePreview.bandTeaser.length).toBeGreaterThan(10);
    expect(next.heritagePreview.bandTeaser).toContain("redéfinir la définition du luxe");
    expect(next.heritageDetails.philosophy.title.length).toBeGreaterThan(3);
    expect(next.heritageDetails.founder.imageUrl.length).toBeGreaterThan(1);
    expect(next.heritageChronology.length).toBeGreaterThan(10);
    expect(next.heritageChronology[0]?.year).toBe("1992");
    expect(next.footer.manifesto).toContain("ATTITUDE");
    expect(CATALOG_FILTER_LABEL.all).toBe("Collections");
  });

  it("normalise la chronologie Origines CRM", () => {
    const next = normalizeShopStorefrontCopy({
      heritageChronology: [
        { year: " 2024 ", label: "DINGRY test" },
        { year: "", label: "ignoré" },
      ],
    });
    expect(next.heritageChronology).toHaveLength(1);
    expect(next.heritageChronology[0]?.year).toBe("2024");
    expect(next.heritageChronology[0]?.label).toBe("DINGRY test");
  });
});