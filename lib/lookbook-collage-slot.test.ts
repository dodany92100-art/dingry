import { describe, expect, it } from "vitest";
import {
  formatLookbookCollageSlotId,
  LOOKBOOK_PHONE_COLLAGE_SLOT_ID,
  lookbookAdminCollageSlotHref,
  lookbookCollageSlotAdminBadgeLabel,
  lookbookCollageSlotBadgeLabel,
} from "@/lib/lookbook-collage-slot";

describe("lookbook-collage-slot", () => {
  it("formate les identifiants de cadre 1-based", () => {
    expect(formatLookbookCollageSlotId(0)).toBe("01");
    expect(formatLookbookCollageSlotId(21)).toBe("22");
    expect(formatLookbookCollageSlotId(27)).toBe("28");
    expect(LOOKBOOK_PHONE_COLLAGE_SLOT_ID).toBe("00");
    expect(lookbookCollageSlotBadgeLabel("05")).toBe("#05");
    expect(lookbookCollageSlotAdminBadgeLabel("05", "https://cdn/x.webp")).toBe("#05 · P");
    expect(lookbookCollageSlotAdminBadgeLabel("00", "https://cdn/clip.mp4")).toBe("#00 · V");
  });

  it("construit l’URL admin lookbook", () => {
    expect(lookbookAdminCollageSlotHref("03")).toBe("/admin?tab=vitrine&section=lookbook&lookbookSlot=03");
    expect(lookbookAdminCollageSlotHref("03", "slide-abc")).toContain("lookbookSlide=slide-abc");
  });
});