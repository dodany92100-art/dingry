/** Tolérance d’aimantation sur les repères (curseurs admin). */
export const ADMIN_TUNE_SNAP_DEFAULT = 10;

export function snapAdminTuneAxis(
  value: number,
  target = 0,
  tolerance = ADMIN_TUNE_SNAP_DEFAULT,
): number {
  if (!Number.isFinite(value)) return target;
  if (Math.abs(value - target) <= tolerance) return target;
  return value;
}

/** Plusieurs cibles (ex. cadrage Origines 22 % et 50 %). */
export function snapAdminTuneAxisNearest(
  value: number,
  targets: readonly number[],
  tolerance = ADMIN_TUNE_SNAP_DEFAULT,
): number {
  if (!Number.isFinite(value)) return targets[0] ?? 0;
  for (const target of targets) {
    if (Math.abs(value - target) <= tolerance) return target;
  }
  return value;
}