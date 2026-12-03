"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DingryProductImage } from "@/components/atoms/dingry-product-image";
import {
  groupAtelierModelsForPicker,
  type AtelierCustomModel,
} from "@/lib/atelier-custom-config";
import { cn } from "@/lib/utils";
import styles from "./atelier-model-picker.module.css";

type AtelierModelPickerProps = {
  models: readonly AtelierCustomModel[];
  activeModelId: string;
  onSelect: (model: AtelierCustomModel) => void;
  className?: string;
  compact?: boolean;
  /** Compact + familles en ligne (ex. colonne photo CUSTOM). */
  inlineGroups?: boolean;
  /** Vignettes seules (libellé en `aria-label` / `title`). */
  hideCardLabels?: boolean;
};

type AtelierModelGroupSectionProps = {
  group: ReturnType<typeof groupAtelierModelsForPicker>[number];
  activeModelId: string;
  activeButtonRef: React.MutableRefObject<HTMLButtonElement | null>;
  hideCardLabels: boolean;
  showNav: boolean;
  onSelect: (model: AtelierCustomModel) => void;
};

function AtelierModelGroupSection({
  group,
  activeModelId,
  activeButtonRef,
  hideCardLabels,
  showNav,
  onSelect,
}: AtelierModelGroupSectionProps) {
  const navActive = showNav && group.models.length > 3;
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollHints, setScrollHints] = useState({ left: false, right: false });

  const refreshScrollHints = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setScrollHints({
      left: track.scrollLeft > 4,
      right: track.scrollLeft + track.clientWidth < track.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    refreshScrollHints();
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(refreshScrollHints);
    observer.observe(track);
    return () => observer.disconnect();
  }, [group.models.length, refreshScrollHints]);

  const scrollTrack = useCallback((direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(112, Math.round(track.clientWidth * 0.72));
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  return (
    <section className={styles.group} aria-labelledby={`atelier-picker-${group.id}`}>
      <p id={`atelier-picker-${group.id}`} className={styles.groupLabel}>
        {group.label}
      </p>
      <div className={navActive ? styles.trackRowOuterNav : styles.trackRowOuter}>
        {navActive ? (
          <button
            type="button"
            className={styles.trackNavBtn}
            aria-label={`${group.label} — précédents`}
            disabled={!scrollHints.left}
            onClick={() => scrollTrack(-1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        ) : null}
        <div
          ref={trackRef}
          className={styles.track}
          role="listbox"
          aria-label={group.label}
          onScroll={refreshScrollHints}
        >
          {group.models.map((model) => {
            const active = model.id === activeModelId;
            return (
              <button
                key={model.id}
                ref={active ? activeButtonRef : undefined}
                type="button"
                role="option"
                aria-selected={active}
                aria-label={model.label}
                title={model.label}
                onClick={() => onSelect(model)}
                className={`${styles.card} ${active ? styles.cardActive : ""} ${
                  hideCardLabels ? styles.cardIconOnly : ""
                }`}
              >
                <span className={styles.thumbWrap}>
                  <DingryProductImage
                    src={model.previewImageUrl}
                    alt=""
                    width={120}
                    height={160}
                    deliveryWidth={280}
                    className={styles.thumb}
                  />
                </span>
                {hideCardLabels ? null : (
                  <span className={styles.meta}>
                    <span className={styles.name}>{model.label}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {navActive ? (
          <button
            type="button"
            className={styles.trackNavBtn}
            aria-label={`${group.label} — suivants`}
            disabled={!scrollHints.right}
            onClick={() => scrollTrack(1)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        ) : null}
      </div>
    </section>
  );
}

export function AtelierModelPicker({
  models,
  activeModelId,
  onSelect,
  className,
  compact = false,
  inlineGroups = false,
  hideCardLabels = false,
}: AtelierModelPickerProps) {
  const groups = groupAtelierModelsForPicker(models);
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);
  const showTrackNav = compact && inlineGroups;

  useEffect(() => {
    activeButtonRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeModelId]);

  if (models.length === 0) {
    return <p className={styles.empty}>Atelier temporairement indisponible.</p>;
  }

  return (
    <div
      className={cn(
        styles.root,
        compact && styles.rootCompact,
        compact && inlineGroups && styles.rootCompactInline,
        className,
      )}
    >
      {groups.map((group) => (
        <AtelierModelGroupSection
          key={group.id}
          group={group}
          activeModelId={activeModelId}
          activeButtonRef={activeButtonRef}
          hideCardLabels={hideCardLabels}
          showNav={showTrackNav}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
