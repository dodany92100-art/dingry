import { describe, expect, it } from "vitest";
import { parseLookbookFields } from "@/lib/admin/parse-lookbook";

describe("parseLookbookFields", () => {
  it("lit cadre et format pour le CRM", () => {
    const form = new FormData();
    form.set("title", "Rue");
    form.set("caption", "Editorial");
    form.set("frameStyle", "polaroid");
    form.set("pieceAspect", "square");
    const parsed = parseLookbookFields(form);
    expect(parsed.error).toBeUndefined();
    expect(parsed.fields.frameStyle).toBe("polaroid");
    expect(parsed.fields.pieceAspect).toBe("square");
  });

  it("auto remet à null", () => {
    const form = new FormData();
    form.set("title", "Rue");
    form.set("frameStyle", "auto");
    const parsed = parseLookbookFields(form, { partial: true });
    expect(parsed.fields.frameStyle).toBeNull();
  });
});