"use client";

import {
  lookbookAdminCollageSlotHref,
  lookbookCrmListAdminBadgeLabel,
} from "@/lib/lookbook-collage-slot";
import styles from "./lookbook-collage-admin-slot-badge.module.css";

type LookbookCollageAdminSlotBadgeProps = {
  crmListNumber: number;
  slideId: string;
  /** URL slide (photo ou .mp4/.webm) · libellé admin P/V. */
  mediaUrl?: string | null;
  className?: string;
  onNavigate?: () => void;
};

export function LookbookCollageAdminSlotBadge({
  crmListNumber,
  slideId,
  mediaUrl = null,
  className,
  onNavigate,
}: LookbookCollageAdminSlotBadgeProps) {
  const label = lookbookCrmListAdminBadgeLabel(crmListNumber, mediaUrl);

  return (
    <button
      type="button"
      className={[styles.badge, className].filter(Boolean).join(" ")}
      aria-label={`Visuel lookbook ${label} · modifier dans le CRM`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onNavigate?.();
        window.location.assign(lookbookAdminCollageSlotHref(crmListNumber, slideId));
      }}
    >
      {label}
    </button>
  );
}