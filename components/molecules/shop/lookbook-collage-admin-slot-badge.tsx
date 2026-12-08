"use client";

import {
  lookbookAdminCollageSlotHref,
  lookbookCollageSlotBadgeLabel,
} from "@/lib/lookbook-collage-slot";
import styles from "./lookbook-collage-admin-slot-badge.module.css";

type LookbookCollageAdminSlotBadgeProps = {
  slotId: string;
  slideId?: string | null;
  className?: string;
  onNavigate?: () => void;
};

export function LookbookCollageAdminSlotBadge({
  slotId,
  slideId = null,
  className,
  onNavigate,
}: LookbookCollageAdminSlotBadgeProps) {
  const label = lookbookCollageSlotBadgeLabel(slotId);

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