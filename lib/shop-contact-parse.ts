import { isShopContactTopic, type ShopContactTopic } from "@/lib/shop-contact-topics";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ShopContactFields = {
  name: string;
  email: string;
  topic: ShopContactTopic;
  orderNumber: string;
  message: string;
  consent: boolean;
  website: string;
};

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
  if (message.length < 10 || message.length > 4000) {
    return { ok: false, error: "Votre message doit contenir entre 10 et 4000 caractères." };
  }
  if (!consent) {
    return { ok: false, error: "Acceptez la politique de confidentialité pour envoyer le formulaire." };
  }

  return {
    ok: true,
    data: { name, email, topic: topicRaw, orderNumber, message, consent, website },
  };
}

export function shopContactIsHoneypot(data: ShopContactFields): boolean {
  return data.website.trim().length > 0;
}