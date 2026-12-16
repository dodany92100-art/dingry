import { SHOP_CONTACT_PHOTO_MAX_BYTES } from "@/lib/shop-contact-photo-limits";
import { isShopContactTopic, type ShopContactTopic } from "@/lib/shop-contact-topics";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SHOP_CONTACT_MESSAGE_MAX_LENGTH = 2000;
export const SHOP_CONTACT_MESSAGE_MIN_LENGTH = 10;

export type ShopContactPhotoAttachment = {
  fileName: string;
  /** Base64 (sans préfixe data:). */
  contentBase64: string;
};

export type ShopContactFields = {
  name: string;
  email: string;
  topic: ShopContactTopic;
  orderNumber: string;
  message: string;
  consent: boolean;
  website: string;
  photo: ShopContactPhotoAttachment | null;
};

function decodeBase64ToBytes(base64: string): Uint8Array | null {
  try {
    if (typeof atob === "function") {
      const binary = atob(base64);
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
      return out;
    }
    return null;
  } catch {
    return null;
  }
}

function isWebpBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function parseOptionalContactPhoto(
  record: Record<string, unknown>,
): { ok: true; photo: ShopContactPhotoAttachment | null } | { ok: false; error: string } {
  const raw = record.photoBase64;
  const rawName = record.photoFileName;
  if (raw === undefined || raw === null || raw === "") {
    return { ok: true, photo: null };
  }
  if (typeof raw !== "string") {
    return { ok: false, error: "Photo jointe invalide." };
  }
  const normalized = raw.trim();
  if (normalized.length === 0) {
    return { ok: true, photo: null };
  }
  const bytes = decodeBase64ToBytes(normalized);
  if (!bytes) {
    return { ok: false, error: "Photo jointe invalide." };
  }
  if (bytes.length === 0 || bytes.length > SHOP_CONTACT_PHOTO_MAX_BYTES) {
    return { ok: false, error: "La photo doit être au format WebP (1 Mo maximum)." };
  }
  if (!isWebpBytes(bytes)) {
    return { ok: false, error: "La photo doit être convertie en WebP avant envoi." };
  }
  const fileName =
    typeof rawName === "string" && rawName.trim().length > 0
      ? rawName.trim().replace(/[^\w.-]+/g, "_").slice(0, 80)
      : "piece-jointe.webp";
  const safeName = fileName.toLowerCase().endsWith(".webp") ? fileName : `${fileName}.webp`;
  return { ok: true, photo: { fileName: safeName, contentBase64: normalized } };
}

export function parseShopContactBody(
  body: unknown,
): { ok: true; data: ShopContactFields } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Requête invalide." };
  }
  const record = body as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim().toLowerCase() : "";
  const topicRaw = typeof record.topic === "string" ? record.topic.trim() : "";
  const orderNumber = typeof record.orderNumber === "string" ? record.orderNumber.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";
  const consent = record.consent === true;
  const website = typeof record.website === "string" ? record.website : "";

  if (website.trim().length > 0) {
    return {
      ok: true,
      data: {
        name: "",
        email: "",
        topic: "commande",
        orderNumber: "",
        message: "",
        consent: true,
        website,
        photo: null,
      },
    };
  }

  if (name.length < 2 || name.length > 120) {
    return { ok: false, error: "Indiquez votre nom." };
  }
  if (email.length > 180 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Indiquez une adresse e-mail valide." };
  }
  if (!isShopContactTopic(topicRaw)) {
    return { ok: false, error: "Choisissez un motif : commande, livraison, retour ou autre." };
  }
  if (orderNumber.length > 48) {
    return { ok: false, error: "Numéro de commande trop long." };
  }
  if (message.length < SHOP_CONTACT_MESSAGE_MIN_LENGTH || message.length > SHOP_CONTACT_MESSAGE_MAX_LENGTH) {
    return {
      ok: false,
      error: `Votre message doit contenir entre ${SHOP_CONTACT_MESSAGE_MIN_LENGTH} et ${SHOP_CONTACT_MESSAGE_MAX_LENGTH} caractères.`,
    };
  }
  if (!consent) {
    return { ok: false, error: "Acceptez la politique de confidentialité pour envoyer le formulaire." };
  }

  const photoParsed = parseOptionalContactPhoto(record);
  if (!photoParsed.ok) {
    return { ok: false, error: photoParsed.error };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic: topicRaw,
      orderNumber,
      message,
      consent,
      website,
      photo: photoParsed.photo,
    },
  };
}

export function shopContactIsHoneypot(data: ShopContactFields): boolean {
  return data.website.trim().length > 0;
}