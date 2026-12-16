import { Ratelimit } from "@upstash/ratelimit";
import { DINGRY_CONTACT_EMAIL } from "@/lib/dingry-legal";
import { DINGRY_ORDERS_INBOX, DINGRY_ORDER_FROM } from "@/lib/dingry-orders-email";
import { escapeHtml } from "@/lib/order-confirmation-email";
import { sendResendEmail } from "@/lib/ops-alert";
import { getSharedRedis } from "@/lib/ratelimit";
import type { ShopContactFields } from "@/lib/shop-contact-parse";
import { shopContactTopicLabelFr } from "@/lib/shop-contact-topics";

export { SHOP_CONTACT_SUCCESS_MESSAGE } from "@/lib/shop-contact-copy";
export {
  parseShopContactBody,
  shopContactIsHoneypot,
  type ShopContactFields,
} from "@/lib/shop-contact-parse";

const REDIS_TIMEOUT_MS = 3000;

let contactLimiter: Ratelimit | null | undefined;

function limiter(): Ratelimit | null {
  if (contactLimiter !== undefined) return contactLimiter;
  const redis = getSharedRedis();
  contactLimiter = redis
    ? new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "60 s"),
        prefix: "dingry:shop-contact",
        analytics: true,
        timeout: REDIS_TIMEOUT_MS,
      })
    : null;
  return contactLimiter;
}

export async function limitShopContact(
  ip: string,
): Promise<{ ok: true } | { ok: false; status: 429 | 503; error: string; retryAfter?: number }> {
  const bucket = limiter();
  if (!bucket) return { ok: false, status: 503, error: "Envoi temporairement indisponible." };
  try {
    const result = await bucket.limit(ip.trim().slice(0, 80) || "unknown");
    void result.pending;
    if (result.reason === "timeout") {
      return { ok: false, status: 503, error: "Envoi temporairement indisponible." };
    }
    if (!result.success) {
      return {
        ok: false,
        status: 429,
        error: "Trop de tentatives. Réessayez dans un instant.",
        retryAfter: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
      };
    }
    return { ok: true };
  } catch (error) {
    console.error("Upstash injoignable", error instanceof Error ? error.message : "erreur");
    return { ok: false, status: 503, error: "Envoi temporairement indisponible." };
  }
}

function displayName(data: ShopContactFields): string {
  return data.name;
}

function resendFrom(): string {
  return process.env.OPS_ALERT_FROM?.trim() || DINGRY_ORDER_FROM;
}

function opsInbox(): string {
  return process.env.OPS_ALERT_EMAIL?.trim() || DINGRY_ORDERS_INBOX;
}

function buildTextSummary(data: ShopContactFields): string {
  const lines = [
    `Motif : ${shopContactTopicLabelFr(data.topic)}`,
    `Nom : ${displayName(data)}`,
    `E-mail : ${data.email}`,
    data.orderNumber ? `N° commande : ${data.orderNumber}` : null,
    "",
    data.message,
  ].filter((line): line is string => line !== null);
  return lines.join("\n");
}

function buildClientHtml(data: ShopContactFields): string {
  const name = escapeHtml(displayName(data));
  const email = escapeHtml(data.email);
  const topic = escapeHtml(shopContactTopicLabelFr(data.topic));
  const orderNumber = data.orderNumber ? escapeHtml(data.orderNumber) : "";
  const messageHtml = escapeHtml(data.message).replaceAll("\n", "<br />");

  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8" /><title>DINGRY — Message reçu</title></head>
<body style="margin:0;padding:0;background:#050505;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#050505;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0f1116;border:1px solid #2a2d35;border-radius:8px;">
        <tr><td style="padding:24px 20px 8px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#9ca3af;">DINGRY</p>
          <h1 style="margin:12px 0 0;font-size:18px;font-weight:600;color:#fcf6ba;letter-spacing:0.06em;">Votre message est bien parti</h1>
        </td></tr>
        <tr><td style="padding:8px 20px 16px;font-size:14px;line-height:1.55;color:#d1d5db;">
          <p style="margin:0;">Bonjour ${name},</p>
          <p style="margin:12px 0 0;">Nous avons bien reçu votre demande. L'équipe DINGRY vous répond sous 24 h.</p>
        </td></tr>
        <tr><td style="padding:0 20px 20px;font-size:13px;line-height:1.55;color:#e5e7eb;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#9ca3af;">Récapitulatif</p>
          <p style="margin:0 0 4px;"><span style="color:#9ca3af;">Motif :</span> ${topic}</p>
          <p style="margin:0 0 4px;"><span style="color:#9ca3af;">E-mail :</span> ${email}</p>
          ${orderNumber ? `<p style="margin:0 0 4px;"><span style="color:#9ca3af;">N° commande :</span> ${orderNumber}</p>` : ""}
          <p style="margin:12px 0 4px;color:#9ca3af;">Message :</p>
          <p style="margin:0;">${messageHtml}</p>
        </td></tr>
        <tr><td style="padding:0 20px 24px;font-size:13px;color:#9ca3af;">
          <p style="margin:0;">Une précision à ajouter ? Répondez à cet e-mail.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

/** @returns true si les deux envois Resend ont réussi (ou config absente en dev local). */
export async function sendShopContactEmails(data: ShopContactFields): Promise<boolean> {
  const from = resendFrom();
  const opsTo = opsInbox();
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";

  if (!apiKey) {
    if (process.env.NODE_ENV === "development") {
      console.info("[shop-contact] dev sans RESEND_API_KEY — message non envoyé", {
        to: opsTo,
        from: data.email,
      });
      return true;
    }
    return false;
  }

  if (!from || !opsTo) {
    console.error("[shop-contact] OPS_ALERT_FROM ou OPS_ALERT_EMAIL manquant");
    return false;
  }

  const summary = buildTextSummary(data);
  const clientName = displayName(data);

  const opsAttachments = data.photo
    ? [{ filename: data.photo.fileName, content: data.photo.contentBase64 }]
    : undefined;

  const opsSent = await sendResendEmail({
    from,
    to: [opsTo],
    replyTo: [data.email],
    subject: `[DINGRY] Contact ${shopContactTopicLabelFr(data.topic)} — ${clientName}`,
    text: [
      `Message reçu via dingry.fr`,
      data.photo ? "Une photo est jointe à cet e-mail (WebP)." : null,
      "",
      summary,
      "",
      `Répondre à : ${data.email}`,
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
    attachments: opsAttachments,
  });

  const clientSent = await sendResendEmail({
    from,
    to: [data.email],
    replyTo: [DINGRY_CONTACT_EMAIL],
    subject: "DINGRY — Votre message a bien été reçu",
    html: buildClientHtml(data),
    text: [
      `Bonjour ${clientName},`,
      "",
      "Nous avons bien reçu votre demande. L'équipe DINGRY vous répond sous 24 h.",
      "",
      "— Récapitulatif —",
      summary,
      "",
      `Service client : ${DINGRY_CONTACT_EMAIL}`,
    ].join("\n"),
  });

  return opsSent && clientSent;
}