import { describe, expect, it } from "vitest";
import {
  normalizeRtsTriptychBlockShifts,
  rtsTriptychCenterShiftStyle,
} from "@/lib/editorial-rts-triptych-center-shift";

describe("editorial-rts-triptych-center-shift", () => {
  it("migre l’ancien scalaire unique", () => {
    const next = normalizeRtsTriptychBlockShifts({ rtsTriptychCenterShiftPx: 40 });
    expect(next.title).toBe(40);
    expect(next.copy).toBe(40);
    expect(next.cta).toBe(40);
    expect(next.symbol).toBe(0);
  });

  it("expose les variables CSS par bloc", () => {
    const style = rtsTriptychCenterShiftStyle({ symbol: 8, title: -12, copy: 4, cta: 20 }) as Record<
      string,
      string
    >;
    expect(style["--e-rts-symbol-y"]).toBe("8px");
    expect(style["--e-rts-cta-y"]).toBe("20px");
  });
});