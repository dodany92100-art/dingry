"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SlidersHorizontal } from "lucide-react";
import { DINGRY_HERITAGE_FOUNDER_SRC, DINGRY_ORIGINES_BAND_PORTRAIT_SRC } from "@/lib/dingry-brand";
import { DINGRY_HERITAGE_CHRONOLOGY } from "@/lib/dingry-heritage-content";
import { useTranslation } from "@/hooks/use-translation";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";
import {
  ADMIN_STOREFRONT_PENCIL_BTN_CLASS,
  AdminStorefrontCopyTrigger,
  AdminStorefrontSectionTools,
} from "@/components/molecules/shop/admin-storefront-copy-panel";
import {
  adminSmartTuneSaveLabel,
  BannerAdminSmartTunePanel,
  BannerAdminTunePanelBridge,
  adminTuneHostClass,
  buildNumericSliderModules,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import {
  clampOriginesPreviewFocusY,
  clampOriginesPreviewOpacity,
  DEFAULT_ORIGINES_PREVIEW_FOCUS_Y,
  DEFAULT_ORIGINES_PREVIEW_OPACITY,
  originesPreviewObjectPosition,
} from "@/lib/origines-preview-focus";
import { cn } from "@/lib/utils";
import { AdminTuneAlignmentGuides } from "@/components/molecules/shop/admin-tune-alignment-guides";
import {
  snapAdminTuneAxis,
  snapAdminTuneAxisNearest,
} from "@/lib/admin-tune-snap";
import styles from "./heritage-section.module.css";

function HeritageChronologyLabel({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return null;
  return (
    <p className={styles.detailChronologyLabel}>
      {lines.map((line, lineIndex) => (
        <span key={`${lineIndex}-${line}`}>
          {lineIndex > 0 ? <br /> : null}
          <span className={lineIndex === 0 ? styles.detailChronologyLabelLead : undefined}>{line}</span>
        </span>
      ))}
    </p>
  );
}

function founderBandTeaser(body: string): string {
  const trimmed = body.trim();
  if (!trimmed) return "";
  const paragraphEnd = trimmed.indexOf("\n\n");
  if (paragraphEnd > 48) return trimmed.slice(0, paragraphEnd).trim();
  const sentenceEnd = trimmed.indexOf(". ");
  if (sentenceEnd > 48 && sentenceEnd < 420) return trimmed.slice(0, sentenceEnd + 1).trim();
  if (trimmed.length <= 320) return trimmed;
  return `${trimmed.slice(0, 317).trimEnd()}…`;
}

function OriginesReadMoreButton({
  open,
  label,
  onClick,
  closeLabel,
}: {
  open: boolean;
  label: string;
  onClick: () => void;
  closeLabel: string;
}) {
  return (
    <div className={styles.ctaRow}>
      <button
        type="button"
        className={`${styles.ctaBtn} dingry-interactive-luxe`}
        aria-expanded={open}
        onClick={onClick}
      >
        <span className="gold-text">
          {open ? closeLabel : label}
          <span aria-hidden>{open ? " ↑" : " →"}</span>
        </span>
      </button>
    </div>
  );
}

type HeritageSectionProps = {
  /** Conservé pour compatibilité vitrine (navigation Ancres) — expand inline sans scroll forcé. */
  scrollToBlock?: (targetId: string) => void;
  /** Curseur de cadrage, réservé à la session admin. */
  adminAdjust?: boolean;
};

export function HeritageSection({ adminAdjust = false, scrollToBlock: _scrollToBlock }: HeritageSectionProps) {
  void _scrollToBlock;
  const { t, dict } = useTranslation();
  const { copy } = useShopStorefrontCopy();
  const chronology =
    copy.heritageChronology.length > 0
      ? copy.heritageChronology
      : dict.heritage.chronology.length > 0
        ? dict.heritage.chronology
        : DINGRY_HERITAGE_CHRONOLOGY;
  const band = copy.heritagePreview;
  const details = copy.heritageDetails;
  const [philosophyOpen, setPhilosophyOpen] = useState(false);
  const [founderOpen, setFounderOpen] = useState(false);
  const founderPreview = founderBandTeaser(details.founder.body);
  const founderPortraitSrc = details.founder.imageUrl || DINGRY_HERITAGE_FOUNDER_SRC;
  const [focusY, setFocusY] = useState(DEFAULT_ORIGINES_PREVIEW_FOCUS_Y);
  const [opacity, setOpacity] = useState(DEFAULT_ORIGINES_PREVIEW_OPACITY);
  const [focusStatus, setFocusStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [focusDirty, setFocusDirty] = useState(false);
  const [focusEditorOpen, setFocusEditorOpen] = useState(false);
  const [focusActiveModule, setFocusActiveModule] = useState<"focusY" | "opacity">("focusY");
  const adjustRef = useRef({ y: DEFAULT_ORIGINES_PREVIEW_FOCUS_Y, opacity: DEFAULT_ORIGINES_PREVIEW_OPACITY });
  const focusTouchedRef = useRef(false);

  useEffect(() => {
    if (!adminAdjust) return;
    let cancelled = false;
    void fetch("/api/shop/origines-focus")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { y?: unknown; opacity?: unknown } | null) => {
        if (cancelled || !data || focusTouchedRef.current) return;
        if (typeof data.y === "number") {
          const y = clampOriginesPreviewFocusY(data.y);
          adjustRef.current.y = y;
          setFocusY(y);
        }
        if (typeof data.opacity === "number") {
          const nextOpacity = clampOriginesPreviewOpacity(data.opacity);
          adjustRef.current.opacity = nextOpacity;
          setOpacity(nextOpacity);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [adminAdjust]);

  function resetOriginesAdjust() {
    if (focusStatus === "saving") return;
    focusTouchedRef.current = true;
    adjustRef.current = {
      y: DEFAULT_ORIGINES_PREVIEW_FOCUS_Y,
      opacity: DEFAULT_ORIGINES_PREVIEW_OPACITY,
    };
    setFocusY(DEFAULT_ORIGINES_PREVIEW_FOCUS_Y);
    setOpacity(DEFAULT_ORIGINES_PREVIEW_OPACITY);
    setFocusDirty(true);
    setFocusStatus("idle");
  }

  function saveOriginesAdjust() {
    if (!adminAdjust || focusStatus === "saving") return;
    setFocusStatus("saving");
    void fetch("/api/admin/shop/origines-focus", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(adjustRef.current),
    })
      .then((response) => {
        if (!response.ok) {
          setFocusStatus("error");
          return;
        }
        setFocusDirty(false);
        setFocusStatus("saved");
        setFocusEditorOpen(false);
      })
      .catch(() => setFocusStatus("error"));
  }

  function updateFocusY(next: number) {
    const y = clampOriginesPreviewFocusY(
      snapAdminTuneAxisNearest(next, [50, DEFAULT_ORIGINES_PREVIEW_FOCUS_Y], 8),
    );
    focusTouchedRef.current = true;
    adjustRef.current.y = y;
    setFocusY(y);
    setFocusDirty(true);
    setFocusStatus("idle");
  }

  function updateOpacity(next: number) {
    const nextOpacity = clampOriginesPreviewOpacity(
      snapAdminTuneAxis(next, DEFAULT_ORIGINES_PREVIEW_OPACITY, 8),
    );
    focusTouchedRef.current = true;
    adjustRef.current.opacity = nextOpacity;
    setOpacity(nextOpacity);
    setFocusDirty(true);
    setFocusStatus("idle");
  }

  const originesTuneModules = useMemo(
    () =>
      buildNumericSliderModules(["focusY", "opacity"] as const, {
        labels: { focusY: "Cadrage", opacity: "Opacité" },
        values: { focusY, opacity },
        min: 0,
        max: 100,
        onChange: (key, value) => (key === "focusY" ? updateFocusY(value) : updateOpacity(value)),
        formatValueLabel: (key, value) =>
          key === "focusY" ? `Cadrage du visuel · ${value}` : `Opacité du visuel · ${value}`,
        formatAriaLabel: (key) =>
          key === "focusY" ? "Cadrage vertical du visuel Origines" : "Opacité du visuel Origines",
      }),
    [focusY, opacity],
  );

  function togglePhilosophy() {
    setPhilosophyOpen((open) => !open);
  }

  function toggleFounder() {
    setFounderOpen((open) => !open);
  }

  const closeDetailsLabel = t("heritageTeaser.closeDetails");

  return (
    <section className="dingry-heritage-band dingry-below-hero-surface dingry-gold-rule-top -mx-4 bg-[#050505] px-4 py-10 sm:-mx-6 sm:px-6 md:py-14 lg:-mx-8 lg:px-8">
      <div className="mb-4 grid grid-cols-1 items-start gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3 md:mb-5">
        <p className="dingry-section-eyebrow m-0 min-w-0">{t("heritageTeaser.eyebrow")}</p>
        {adminAdjust ? (
          <AdminStorefrontSectionTools className="sm:justify-self-end">
            <AdminStorefrontCopyTrigger mode="heritage" ariaLabel="Modifier les textes Origines" />
            {!focusEditorOpen ? (
              <button
                type="button"
                className={ADMIN_STOREFRONT_PENCIL_BTN_CLASS}
                aria-label="Régler le visuel Origines"
                onClick={() => setFocusEditorOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </button>
            ) : null}
          </AdminStorefrontSectionTools>
        ) : null}
      </div>

      <div className={styles.previewCardStack}>
      <div
        className={cn(
          styles.previewCard,
          adminTuneHostClass(adminAdjust && focusEditorOpen),
        )}
      >
        <figure
          className={styles.previewFigure}
          style={
            adminAdjust
              ? ({
                  "--origines-portrait-brightness": (0.35 + 0.65 * (opacity / 100)).toFixed(3),
                } as CSSProperties)
              : undefined
          }
        >
          <img
            src={DINGRY_ORIGINES_BAND_PORTRAIT_SRC}
            alt=""
            className={styles.previewFigureMedia}
            style={
              adminAdjust
                ? { objectPosition: originesPreviewObjectPosition(focusY) }
                : undefined
            }
            width={640}
            height={640}
            loading="lazy"
            decoding="async"
          />
        </figure>
        {adminAdjust && focusEditorOpen ? (
          <AdminTuneAlignmentGuides
            className="dingry-origines-tune-guides"
            {...(focusActiveModule === "focusY"
              ? {
                  vertical: { value: focusY, snapTo: 50, label: "cadrage · 50 %" },
                }
              : {
                  vertical: {
                    value: opacity,
                    snapTo: DEFAULT_ORIGINES_PREVIEW_OPACITY,
                    label: "opacité · 100 %",
                  },
                })}
          />
        ) : null}
        {adminAdjust && focusEditorOpen ? (
          <BannerAdminTunePanelBridge dragKey="origines-preview">
            <BannerAdminSmartTunePanel
              hint="Recadre la photo ou l’opacité avec les curseurs, puis enregistre."
              modules={originesTuneModules}
              activeId={focusActiveModule}
              onSelect={(id) => setFocusActiveModule(id as "focusY" | "opacity")}
              onSave={saveOriginesAdjust}
              onReset={resetOriginesAdjust}
              onClose={() => setFocusEditorOpen(false)}
              saveDisabled={!focusDirty}
              saving={focusStatus === "saving"}
              saveLabel={adminSmartTuneSaveLabel(focusDirty, focusStatus)}
            />
          </BannerAdminTunePanelBridge>
        ) : null}
        <div className={styles.previewStory}>
          <h2 className={styles.previewStoryTitle}>{band.bandTitle}</h2>
          <p className={styles.previewStoryBody}>{band.bandTeaser}</p>
          {philosophyOpen ? (
            <article id="origines-philosophie" className={styles.detailChunk}>
              {details.philosophy.imageUrl ? (
                <figure className={styles.detailInlineFigure}>
                  <img
                    src={details.philosophy.imageUrl}
                    alt=""
                    className={styles.detailInlineMedia}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
              ) : null}
              <p className={styles.detailBody}>{details.philosophy.body}</p>
            </article>
          ) : null}
          <OriginesReadMoreButton
            open={philosophyOpen}
            label={band.bandCta}
            closeLabel={closeDetailsLabel}
            onClick={togglePhilosophy}
          />
        </div>
      </div>

      <div className={cn(styles.previewCard, styles.previewCardMediaRight)}>
        <div className={styles.previewStory}>
          <h2 className={styles.previewStoryTitle}>{details.founder.title}</h2>
          <p className={styles.previewStoryBody}>{founderPreview}</p>
          {founderOpen ? (
            <article id="origines-fondateur" className={styles.detailChunk}>
              <p className={styles.detailBody}>{details.founder.body}</p>
            </article>
          ) : null}
          <OriginesReadMoreButton
            open={founderOpen}
            label={band.bandCta}
            closeLabel={closeDetailsLabel}
            onClick={toggleFounder}
          />
        </div>
        <figure className={styles.previewFigure}>
          <img
            src={founderPortraitSrc}
            alt=""
            className={styles.previewFigureMedia}
            width={640}
            height={640}
            loading="lazy"
            decoding="async"
          />
        </figure>
      </div>
      </div>

      <section className={styles.sectionChronology} aria-labelledby="origines-chronology-title">
        <h2 id="origines-chronology-title" className="dingry-section-eyebrow m-0 min-w-0">
          {t("heritageReader.chronologyEyebrow")}
        </h2>
        <div className={styles.detailChronologyTrack}>
          <div className={styles.detailChronologyRail}>
            <div className={styles.detailChronologyLine} aria-hidden />
            <ol className={styles.detailChronologyList}>
              {chronology.map((milestone, index) => (
                <li key={`${milestone.year}-${index}`} className={styles.detailChronologyItem}>
                  <span className={styles.detailChronologyMarker} aria-hidden />
                  <p className={styles.detailChronologyYear}>{milestone.year}</p>
                  <HeritageChronologyLabel text={milestone.label} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </section>
  );
}