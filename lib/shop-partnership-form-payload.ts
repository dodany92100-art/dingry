import type { ShopPartnershipFields } from "@/lib/shop-partnership-parse";
import { isShopPartnershipActivityType, type ShopPartnershipActivityType } from "@/lib/shop-partnership-types";

/** Champs retirés du formulaire vitrine — conservés vides pour l’API / e-mail ops. */
const RETIRED_FORM_FIELDS = {
  regions: "",
  siretVat: "",
  storeCount: "",
  brandsDistributed: "",
} as const satisfies Pick<
  ShopPartnershipFields,
  "regions" | "siretVat" | "storeCount" | "brandsDistributed"
>;

const DEFAULT_ACTIVITY_TYPE: ShopPartnershipActivityType = "boutique_independante";

export type ShopPartnershipFormSyncState = {
  message: string;
};

export function readShopPartnershipFormPayload(
  form: HTMLFormElement | null,
  sync: ShopPartnershipFormSyncState,
): ShopPartnershipFields {
  if (!form) {
    return {
      name: "",
      role: "",
      email: "",
      phone: "",
      companyName: "",
      websiteOrSocial: "",
      ...RETIRED_FORM_FIELDS,
      activityType: DEFAULT_ACTIVITY_TYPE,
      message: sync.message,
      consent: false,
      website: "",
    };
  }

  const fd = new FormData(form);
  const activityRaw = String(fd.get("activityType") ?? "");

  return {
    name: String(fd.get("name") ?? ""),
    role: String(fd.get("role") ?? ""),
    email: String(fd.get("email") ?? ""),
    phone: String(fd.get("phone") ?? ""),
    companyName: String(fd.get("companyName") ?? ""),
    websiteOrSocial: String(fd.get("websiteOrSocial") ?? ""),
    ...RETIRED_FORM_FIELDS,
    activityType: isShopPartnershipActivityType(activityRaw) ? activityRaw : DEFAULT_ACTIVITY_TYPE,
    message: String(fd.get("message") ?? ""),
    consent: fd.get("consent") === "on",
    website: String(fd.get("website") ?? ""),
  };
}