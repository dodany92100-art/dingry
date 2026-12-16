import { describe, expect, it } from "vitest";
import { formatLookbookError, LOOKBOOK_ERROR } from "@/lib/admin/lookbook-errors";

describe("formatLookbookError", () => {
  it("ajoute le code une seule fois", () => {
    expect(formatLookbookError("Impossible d'enregistrer la slide.", LOOKBOOK_ERROR.SERVER)).toBe(
      "Impossible d'enregistrer la slide. [LK011]",
    );
    expect(formatLookbookError("Déjà tagué [LK011]", LOOKBOOK_ERROR.SERVER)).toBe("Déjà tagué [LK011]");
  });
});