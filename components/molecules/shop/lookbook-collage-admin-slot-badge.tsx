"use client";

import {
  lookbookAdminCollageSlotHref,
  lookbookCollageSlotAdminBadgeLabel,
} from "@/lib/lookbook-collage-slot";
import styles from "./lookbook-collage-admin-slot-badge.module.css";

type LookbookCollageAdminSlotBadgeProps = {
  slotId: string;
  slideId?: string | null;
  /** URL slide (photo ou .mp4/.webm) · libellé admin P/V. */
  mediaUrl?: string | null;
  className?: string;
  onNavigate?: () => void;
};

export function LookbookCollageAdminSlotBadge({
  slotId,
  slideId = null,
  mediaUrl = null,
  className,
  onNavigate,
}: LookbookCollageAdminSlotBadgeProps) {
  const label = lookbookCollageSlotAdminBadgeLabel(slotId, mediaUrl);

  return (
    <button
      type="button"
      className={[styles.badge, className].filter(Boolean).join(" ")}
      aria-label={`Cadre lookbook ${label}${slideId ? " · modifier le visuel" : " · ouvrir le CRM"}`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onNavigate?.();
        window.location.assign(lookbookAdminCollageSlotHref(slotId, slideId));
      }}
    >
      {label}
    </button>
  );
}