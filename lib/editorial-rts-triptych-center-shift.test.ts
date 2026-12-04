import { describe, expect, it } from "vitest";
import {
  normalizeRtsTriptychBlockShifts,
  rtsTriptychCenterShiftStyle,
  rtsTriptychShiftDeltaFromPointer,
} from "@/lib/editorial-rts-triptych-center-shift";

describe("editorial-rts-triptych-center-shift", () => {
  it("ignore les décalages sans layoutVersion (refonte v2)", () => {
    const next = normalizeRtsTriptychBlockShifts({ rtsTriptychCenterShiftPx: 40 });
    expect(next).toEqual({ symbol: 0, title: 0, copy: 0, cta: 0 });
  });

  it("accepte le PATCH admin (blocs plats, sans layoutVersion)", () => {
    const next = normalizeRtsTriptychBlockShifts({ symbol: 0, title: 12, copy: -4, cta: 20 });
    expect(next).toEqual({ symbol: 0, title: 12, copy: -4, cta: 20 });
  });

  it("accepte la réponse GET shop (wrapper rtsTriptychBlockShifts)", () => {
    const next = normalizeRtsTriptychBlockShifts({
      rtsTriptychBlockShifts: { symbol: 0, title: 5, copy: 0, cta: -8 },
    });
    expect(next.title).toBe(5);
    expect(next.cta).toBe(-8);
  });

  it("migre les blocs en px legacy vers % (layoutVersion 2)", () => {
    const next = normalizeRtsTriptychBlockShifts({
      layoutVersion: 2,
      rtsTriptychBlockShifts: { title: 52, copy: 0, symbol: 0, cta: 0 },
    });
    expect(next.title).toBe(10);
  });

  it("convertit le drag pointeur en % hauteur colonne", () => {
    expect(rtsTriptychShiftDeltaFromPointer(52, 520)).toBe(10);
    expect(rtsTriptychShiftDeltaFromPointer(-26, 520)).toBe(-5);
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