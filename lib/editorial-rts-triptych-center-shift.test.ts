import { describe, expect, it } from "vitest";
import {
  normalizeRtsTriptychBlockShifts,
  rtsTriptychCenterShiftStyle,
} from "@/lib/editorial-rts-triptych-center-shift";

describe("editorial-rts-triptych-center-shift", () => {
  it("migre l’ancien scalaire unique (px → % hauteur colonne)", () => {
    const next = normalizeRtsTriptychBlockShifts({ rtsTriptychCenterShiftPx: 40 });
    expect(next.title).toBe(8);
    expect(next.copy).toBe(8);
    expect(next.cta).toBe(8);
    expect(next.symbol).toBe(0);
  });

  it("migre les blocs en px legacy vers %", () => {
    const next = normalizeRtsTriptychBlockShifts({
      rtsTriptychBlockShifts: { title: 52, copy: 0, symbol: 0, cta: 0 },
    });
    expect(next.title).toBe(10);
  });

  it("expose les variables CSS unitaires (% · cqh)", () => {
    const style = rtsTriptychCenterShiftStyle({ symbol: 8, title: -12, copy: 4, cta: 20 }) as Record<
      string,
      string
    >;
    expect(style["--e-rts-symbol-y"]).toBe("8");
    expect(style["--e-rts-cta-y"]).toBe("20");
  });
});