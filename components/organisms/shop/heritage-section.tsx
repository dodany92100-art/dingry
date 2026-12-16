"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  DINGRY_HERITAGE_FOUNDER_SRC,
  DINGRY_HERITAGE_MODE_VISUAL_SRC,
  DINGRY_HERITAGE_MUSIC_VISUAL_SRC,
  DINGRY_ORIGINES_BAND_PORTRAIT_SRC,
} from "@/lib/dingry-brand";
import { DINGRY_HERITAGE_CHRONOLOGY } from "@/lib/dingry-heritage-content";
import { useTranslation } from "@/hooks/use-translation";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";
import {
  heritageDetailExpandedSuffix,
  resolveOriginesPhilosophyCardText,
} from "@/lib/shop-storefront-copy";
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
    .replace(/Direction artistique/g, "Direction Artistique")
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

const ARTICLE_HEADING_RE =
  /^(notre philosophie|attitude before status|timeless by nature|un esprit créatif\. une vision indépendante\.?|la musique\s*[-—]\s*les premières expressions|la mode\s*[-—]\s*l['’]esprit entrepreneurial|une vision qui évolue|dingry\s*[-—]\s*un nouveau chapitre|le fondateur\s*[-—].+)$/i;
const ARTICLE_SIGNOFF_RE = /^(DINGRY\.?|LE LUXE EST DANS L['’]ATTITUDE\.?)$/i;
const ARTICLE_TITLE_SPLIT_RE =
  /(?=\s*(?:UN ESPRIT CRÉATIF\. UNE VISION INDÉPENDANTE\.?|LA MUSIQUE\s*[-—]\s*LES PREMIÈRES EXPRESSIONS|LA MODE\s*[-—]\s*L['’]ESPRIT ENTREPRENEURIAL|UNE VISION QUI ÉVOLUE|DINGRY\s*[-—]\s*UN NOUVEAU CHAPITRE|NOTRE PHILOSOPHIE|ATTITUDE BEFORE STATUS|TIMELESS BY NATURE))/gi;

function isAllCapsHeading(line: string): boolean {
  if (line.length < 10 || line.length > 110) return false;
  const letters = [...line].filter((char) => /\p{L}/u.test(char));
  if (letters.length < 8) return false;
  const upper = letters.filter((char) => char === char.toUpperCase() && char !== char.toLowerCase());
  return upper.length / letters.length >= 0.9;
}

function isHeadingLine(line: string): boolean {
  return ARTICLE_HEADING_RE.test(line) || isAllCapsHeading(line);
}

function HeritageArticleLine({ line }: { line: string }) {
  if (ARTICLE_SIGNOFF_RE.test(line)) {
    return <p className={styles.articleSignOff}>{line}</p>;
  }
  if (isHeadingLine(line)) {
    return <h3 className={styles.articleHeading}>{line}</h3>;
  }
  return <p className={styles.articleP}>{line}</p>;
}

type HeritageArticleBlock = { lines: string[] };

function parseHeritageArticleBlocks(text: string): HeritageArticleBlock[] {
  const normalized = text.replace(/\r\n/g, "\n").replace(ARTICLE_TITLE_SPLIT_RE, "\n\n");
  return normalized
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    )
    .filter((lines) => lines.length > 0)
    .map((lines) => ({ lines }));
}

type FounderChapterVisualSlot = {
  src?: string;
  alt: string;
  caption: string;
  ratio: "16/9" | "4/5";
};

function founderChapterVisualAfterHeading(
  heading: string,
  visuals: {
    musicAlt: string;
    musicCaption: string;
    modeAlt: string;
    modeCaption: string;
  },
): FounderChapterVisualSlot | null {
  const line = heading.trim();
  if (/^la musique\s*[-—]/i.test(line)) {
    return {
      src: DINGRY_HERITAGE_MUSIC_VISUAL_SRC,
      alt: visuals.musicAlt,
      caption: visuals.musicCaption,
      ratio: "16/9",
    };
  }
  if (/^la mode\s*[-—]/i.test(line)) {
    return {
      src: DINGRY_HERITAGE_MODE_VISUAL_SRC,
      alt: visuals.modeAlt,
      caption: visuals.modeCaption,
      ratio: "4/5",
    };
  }
  if (/^une vision qui évolue/i.test(line)) {
    return {
      alt: "Vision créative — espace photo",
      caption: "Une vision qui évolue — espace photo",
      ratio: "16/9",
    };
  }
  if (/^dingry\s*[-—]\s*un nouveau chapitre/i.test(line)) {
    return {
      alt: "DINGRY — espace photo",
      caption: "DINGRY — espace photo",
      ratio: "4/5",
    };
  }
  return null;
}

function firstHeadingInBlock(block: HeritageArticleBlock): string | null {
  for (const line of block.lines) {
    if (isHeadingLine(line)) return line;
  }
  return null;
}

function HeritageDetailChapterVisual({ slot }: { slot: FounderChapterVisualSlot }) {
  const ratioClass = slot.ratio === "16/9" ? styles.detailChapterVisualRatio169 : styles.detailChapterVisualRatio45;
  return (
    <figure className={styles.detailChapterVisual}>
      {slot.src ? (
        <img
          src={slot.src}
          alt={slot.alt}
          className={`${styles.detailChapterVisualMedia} ${ratioClass}`}
          loading="lazy"
        />
      ) : (
        <div
          className={`${styles.detailChapterVisualPlaceholder} ${ratioClass}`}
          role="img"
          aria-label={slot.alt}
        >
          <span className={styles.detailChapterVisualPlaceholderLabel}>Espace photo</span>
        </div>
      )}
      <figcaption className={styles.detailChapterVisualCaption}>{slot.caption}</figcaption>
    </figure>
  );
}

function HeritageArticleProse({ text, className }: { text: string; className?: string }) {
  const blocks = parseHeritageArticleBlocks(text);
  return (
    <div className={className ?? undefined}>
      {blocks.map((block, index) => (
        <section key={`${index}-${block.lines[0]?.slice(0, 24)}`} className={styles.articleSection}>
          {block.lines.map((line) => (
            <HeritageArticleLine key={line} line={line} />
          ))}
        </section>
      ))}
    </div>
  );
}

function HeritageFounderDetailProse({
  text,
  className,
  visuals,
}: {
  text: string;
  className?: string;
  visuals: {
    musicAlt: string;
    musicCaption: string;
    modeAlt: string;
    modeCaption: string;
  };
}) {
  const blocks = parseHeritageArticleBlocks(text);
  return (
    <div className={className ?? undefined}>
      {blocks.map((block, index) => {
        const heading = firstHeadingInBlock(block);
        const visualSlot = heading ? founderChapterVisualAfterHeading(heading, visuals) : null;
        return (
          <Fragment key={`${index}-${block.lines[0]?.slice(0, 24)}`}>
            <section className={styles.articleSection}>
              {block.lines.map((line) => (
                <HeritageArticleLine key={line} line={line} />
              ))}
            </section>
            {visualSlot ? <HeritageDetailChapterVisual slot={visualSlot} /> : null}
          </Fragment>
        );
      })}
    </div>
  );
}

/** Aperçu carte fondateur + suite « Lire plus » (repère éditorial Word). */
function splitFounderBodyForCard(body: string): { preview: string; expand: string } {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  if (!normalized) return { preview: "", expand: "" };
  const suiteMatch = normalized.match(/\n\s*Issu de la culture urbaine\b/i);
  if (!suiteMatch || suiteMatch.index === undefined) {
    return { preview: normalized, expand: "" };
  }
  const preview = normalized.slice(0, suiteMatch.index).trim();
  const expand = normalized.slice(suiteMatch.index).trim();
  return { preview: preview || normalized, expand };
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
        <span className={styles.ctaBtnLabel}>
          <span className="gold-text">{open ? closeLabel : label}</span>
          {open ? (
            <X className={styles.ctaBtnCloseIcon} strokeWidth={2.25} aria-hidden />
          ) : (
            <span className="gold-text" aria-hidden>
              {" "}
              →
            </span>
          )}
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
  const founderBodyRaw = (details.founder.body ?? "").trim();
  const { preview: founderCardText, expand: founderExpandedBody } =
    splitFounderBodyForCard(founderBodyRaw);
  const philosophyCardText = resolveOriginesPhilosophyCardText(copy.heritagePreview, details.philosophy);
  const philosophyExpandedBody = heritageDetailExpandedSuffix(
    philosophyCardText,
    details.philosophy.body ?? "",
  );
  const philosophyHasMore = philosophyExpandedBody.length > 0;
  const founderHasMore = founderExpandedBody.length > 0;

  useEffect(() => {
    if (!philosophyOpen && !founderOpen) return;
    const lookbook = document.getElementById("lookbook");
    if (!lookbook) return;
    const root = lookbook.closest(".dingry-page");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setPhilosophyOpen(false);
        setFounderOpen(false);
      },
      {
        root: root instanceof Element ? root : null,
        threshold: 0.08,
        rootMargin: "0px 0px -25% 0px",
      },
    );
    observer.observe(lookbook);
    return () => observer.disconnect();
  }, [philosophyOpen, founderOpen]);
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
        <p className={`dingry-catalog-collection-eyebrow m-0 min-w-0 ${styles.bandEyebrow}`}>
          {t("heritageTeaser.eyebrow")}
        </p>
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
          <h2 className={styles.previewStoryTitle}>
            {details.philosophy.title.trim() || band.bandTitle}
          </h2>
          <HeritageArticleProse text={philosophyCardText} className={styles.previewStoryBody} />
          {philosophyOpen && philosophyHasMore ? (
            <article id="origines-philosophie" className={styles.detailChunk}>
              <HeritageArticleProse text={philosophyExpandedBody} className={styles.detailBody} />
            </article>
          ) : null}
          {philosophyHasMore ? (
            <OriginesReadMoreButton
              open={philosophyOpen}
              label={band.bandCta}
              closeLabel={closeDetailsLabel}
              onClick={togglePhilosophy}
            />
          ) : null}
        </div>
      </div>

      <div className={cn(styles.previewCard, styles.previewCardMediaRight)}>
        <div className={styles.previewStory}>
          <h2 className={styles.previewStoryTitle}>{details.founder.title}</h2>
          <HeritageArticleProse text={founderCardText} className={styles.previewStoryBody} />
          {founderOpen && founderHasMore ? (
            <article id="origines-fondateur" className={styles.detailChunk}>
              <HeritageFounderDetailProse
                text={founderExpandedBody}
                className={styles.detailBody}
                visuals={dict.heritage.visuals}
              />
            </article>
          ) : null}
          {founderHasMore ? (
            <OriginesReadMoreButton
              open={founderOpen}
              label={band.bandCta}
              closeLabel={closeDetailsLabel}
              onClick={toggleFounder}
            />
          ) : null}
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