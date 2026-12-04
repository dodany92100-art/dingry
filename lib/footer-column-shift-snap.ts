import { ADMIN_TUNE_SNAP_DEFAULT, snapAdminTuneAxis } from "@/lib/admin-tune-snap";

/** @deprecated Utiliser ADMIN_TUNE_SNAP_DEFAULT */
export const FOOTER_COLUMN_SHIFT_SNAP_PX = ADMIN_TUNE_SNAP_DEFAULT;

export function snapFooterColumnShiftAxis(value: number): number {
  return snapAdminTuneAxis(value, 0, ADMIN_TUNE_SNAP_DEFAULT);
}