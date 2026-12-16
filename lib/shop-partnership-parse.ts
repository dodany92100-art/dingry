import {
  isShopPartnershipActivityType,
  isShopPartnershipStoreCount,
  type ShopPartnershipActivityType,
  type ShopPartnershipStoreCount,
} from "@/lib/shop-partnership-types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+0-9()[\].\s-]{6,28}$/;

export const SHOP_PARTNERSHIP_MESSAGE_MAX_LENGTH = 4000;
export const SHOP_PARTNERSHIP_MESSAGE_MIN_LENGTH = 20;

export type ShopPartnershipFields = {
  name: string;
  role: string;
  email: string;
  phone: string;
  companyName: string;
  websiteOrSocial: string;
  regions: string;
  siretVat: string;
  activityType: ShopPartnershipActivityType;
  storeCount: ShopPartnershipStoreCount | "";
  brandsDistributed: string;
  message: string;
  consent: boolean;
  website: string;
};

export function parseShopPartnershipBody(
  body: unknown,
): { ok: true; data: ShopPartnershipFields } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Requête invalide." };
  }
  const record = body as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const role = typeof record.role === "string" ? record.role.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
  const phone = typeof record.phone === "string" ? record.phone.trim() : "";
  const companyName = typeof record.companyName === "string" ? record.companyName.trim() : "";
  const websiteOrSocial = typeof record.websiteOrSocial === "string" ? record.websiteOrSocial.trim() : "";
  const regions = typeof record.regions === "string" ? record.regions.trim() : "";
  const siretVat = typeof record.siretVat === "string" ? record.siretVat.trim() : "";
  const activityRaw = typeof record.activityType === "string" ? record.activityType.trim() : "";
  const storeCountRaw = typeof record.storeCount === "string" ? record.storeCount.trim() : "";
  const brandsDistributed =
    typeof record.brandsDistributed === "string" ? record.brandsDistributed.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";
  const consent = record.consent === true;
  const website = typeof record.website === "string" ? record.website : "";

  if (website.trim().length > 0) {
    return {
      ok: true,
      data: {
        name: "",
        role: "",
        email: "",
        phone: "",
        companyName: "",
        websiteOrSocial: "",
        regions: "",
        siretVat: "",
        activityType: "boutique_independante",
        storeCount: "1-5",
        brandsDistributed: "",
        message: "",
        consent: true,
        website,
      },
    };
  }

  if (name.length < 2 || name.length > 120) {
    return { ok: false, error: "Indiquez votre prénom et nom." };
  }
  if (role.length < 2 || role.length > 80) {
    return { ok: false, error: "Indiquez votre fonction ou poste." };
  }
  if (email.length > 180 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Indiquez une adresse e-mail professionnelle valide." };
  }
  if (!PHONE_PATTERN.test(phone)) {
    return { ok: false, error: "Indiquez un numéro de téléphone valide." };
  }
  if (companyName.length < 2 || companyName.length > 120) {
    return { ok: false, error: "Indiquez le nom de votre société." };
  }
  if (websiteOrSocial.length > 200) {
    return { ok: false, error: "Site ou réseaux : texte trop long." };
  }
  if (regions.length > 200) {
    return { ok: false, error: "Pays et régions : texte trop long." };
  }
  if (siretVat.length > 48) {
    return { ok: false, error: "Numéro SIRET / TVA trop long." };
  }
  if (!isShopPartnershipActivityType(activityRaw)) {
    return { ok: false, error: "Choisissez un type d'activité." };
  }
  if (storeCountRaw !== "" && !isShopPartnershipStoreCount(storeCountRaw)) {
    return { ok: false, error: "Nombre de points de vente invalide." };
  }
  if (brandsDistributed.length > 300) {
    return { ok: false, error: "Liste des marques : texte trop long." };
  }
  if (
    message.length < SHOP_PARTNERSHIP_MESSAGE_MIN_LENGTH ||
    message.length > SHOP_PARTNERSHIP_MESSAGE_MAX_LENGTH
  ) {
    return {
      ok: false,
      error: `Décrivez votre projet (${SHOP_PARTNERSHIP_MESSAGE_MIN_LENGTH} à ${SHOP_PARTNERSHIP_MESSAGE_MAX_LENGTH} caractères).`,
    };
  }
  if (!consent) {
    return { ok: false, error: "Acceptez la politique de confidentialité pour envoyer le formulaire." };
  }

  return {
    ok: true,
    data: {
      name,
      role,
      email,
      phone,
      companyName,
      websiteOrSocial,
      regions,
      siretVat,
      activityType: activityRaw,
      storeCount: isShopPartnershipStoreCount(storeCountRaw) ? storeCountRaw : "",
      brandsDistributed,
      message,
      consent,
      website,
    },
  };
}

export function shopPartnershipIsHoneypot(data: ShopPartnershipFields): boolean {
  return data.website.trim().length > 0;
}