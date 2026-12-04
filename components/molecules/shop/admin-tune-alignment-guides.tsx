"use client";

import { cn } from "@/lib/utils";
import { ADMIN_TUNE_SNAP_DEFAULT, snapAdminTuneAxis } from "@/lib/admin-tune-snap";

export type AdminTuneGuideAxis = {
  value: number;
  snapTo?: number;
  label?: string;
};

type AdminTuneAlignmentGuidesProps = {
  horizontal?: AdminTuneGuideAxis;
  vertical?: AdminTuneGuideAxis;
  snapThreshold?: number;
  className?: string;
};

export function AdminTuneAlignmentGuides({
  horizontal,
  vertical,
  snapThreshold = ADMIN_TUNE_SNAP_DEFAULT,
  className,
}: AdminTuneAlignmentGuidesProps) {
  const snapX = horizontal?.snapTo ?? 0;
  const snapY = vertical?.snapTo ?? 0;
  const onCenterX =
    horizontal !== undefined &&
    snapAdminTuneAxis(horizontal.value, snapX, snapThreshold) === snapX;
  const onCenterY =
    vertical !== undefined &&
    snapAdminTuneAxis(vertical.value, snapY, snapThreshold) === snapY;

  const tag =
    horizontal?.label ??
    vertical?.label ??
    (snapX === 0 && snapY === 0 ? "centre · 0" : `repère · ${snapX}`);

  return (
    <div className={cn("dingry-admin-tune-guides", className)} aria-hidden>
      <span
        className={cn(
          "dingry-admin-tune-guides__line dingry-admin-tune-guides__line--v dingry-admin-tune-guides__line--mid",
          onCenterX && "is-snapped",
        )}
      />
      <span className="dingry-admin-tune-guides__line dingry-admin-tune-guides__line--v dingry-admin-tune-guides__line--25" />
      <span className="dingry-admin-tune-guides__line dingry-admin-tune-guides__line--v dingry-admin-tune-guides__line--75" />
      <span
        className={cn(
          "dingry-admin-tune-guides__line dingry-admin-tune-guides__line--h dingry-admin-tune-guides__line--mid",
          onCenterY && "is-snapped",
        )}
      />
      <span className="dingry-admin-tune-guides__line dingry-admin-tune-guides__line--h dingry-admin-tune-guides__line--third" />
      <span className="dingry-admin-tune-guides__line dingry-admin-tune-guides__line--h dingry-admin-tune-guides__line--two-thirds" />
      <span className="dingry-admin-tune-guides__crosshair" />
      <span className="dingry-admin-tune-guides__tag dingry-admin-tune-guides__tag--center">
        {tag}
      </span>
    </div>
  );
}