import { DINGRY_CONTACT_EMAIL } from "@/lib/dingry-legal";
import { DINGRY_ORDERS_INBOX, DINGRY_ORDER_FROM } from "@/lib/dingry-orders-email";
import { escapeHtml } from "@/lib/order-confirmation-email";
import { sendResendEmail } from "@/lib/ops-alert";
import { limitShopContact } from "@/lib/shop-contact";
import type { ShopPartnershipFields } from "@/lib/shop-partnership-parse";
import {
  shopPartnershipActivityLabelFr,
  shopPartnershipStoreCountLabelFr,
} from "@/lib/shop-partnership-types";

export {
  parseShopPartnershipBody,
  shopPartnershipIsHoneypot,
  type ShopPartnershipFields,
} from "@/lib/shop-partnership-parse";

export { limitShopContact as limitShopPartnership };

function resendFrom(): string {
  return process.env.OPS_ALERT_FROM?.trim() || DINGRY_ORDER_FROM;
}

function opsInbox(): string {
  return process.env.OPS_ALERT_EMAIL?.trim() || DINGRY_ORDERS_INBOX;
}

function buildTextSummary(data: ShopPartnershipFields): string {
  return [
    `Contact : ${data.name} — ${data.role}`,
    `E-mail : ${data.email}`,
    `Téléphone : ${data.phone}`,
    "",
    `Société : ${data.companyName}`,
    data.websiteOrSocial ? `Site / réseaux : ${data.websiteOrSocial}` : null,
    data.regions ? `Zones : ${data.regions}` : null,
    data.siretVat ? `SIRET / TVA : ${data.siretVat}` : null,
    `Activité : ${shopPartnershipActivityLabelFr(data.activityType)}`,
    data.storeCount ? `Points de vente : ${shopPartnershipStoreCountLabelFr(data.storeCount)}` : null,
    data.brandsDistributed ? `Marques distribuées : ${data.brandsDistributed}` : null,
    "",
    "Projet :",
    data.message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

const SHOP_PARTNERSHIP_CLIENT_SUBJECT = "DINGRY Paris - Nous avons bien reçu ton message";

function buildClientText(data: ShopPartnershipFields): string {
  return [
    `Bonjour ${data.name},`,
    "",
    "Nous accusons bonne réception de votre demande de partenariat, et nous vous répondrons sous 3 jours ouvrés.",
    "",
    "Voici le message que vous nous avez transmis :",
    `« ${data.message} »`,
    "",
    "À très vite,",
    "L'équipe DINGRY Paris",
  ].join("\n");
}

function buildClientHtml(data: ShopPartnershipFields): string {
  const name = escapeHtml(data.name);
  const messageHtml = escapeHtml(data.message).replaceAll("\n", "<br />");

  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8" /><title>${escapeHtml(SHOP_PARTNERSHIP_CLIENT_SUBJECT)}</title></head>
<body style="margin:0;padding:0;background:#050505;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#050505;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0f1116;border:1px solid #2a2d35;border-radius:8px;">
        <tr><td style="padding:24px 20px 8px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:#9ca3af;">DINGRY Paris</p>
        </td></tr>
        <tr><td style="padding:8px 20px 24px;font-size:14px;line-height:1.6;color:#d1d5db;">
          <p style="margin:0;">Bonjour ${name},</p>
          <p style="margin:12px 0 0;">Nous accusons bonne réception de votre demande de partenariat, et nous vous répondrons sous 3 jours ouvrés.</p>
          <p style="margin:16px 0 8px;">Voici le message que vous nous avez transmis&nbsp;:</p>
          <p style="margin:0;color:#e5e7eb;">«&nbsp;${messageHtml}&nbsp;»</p>
          <p style="margin:20px 0 0;">À très vite,<br />L'équipe DINGRY Paris</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

export async function sendShopPartnershipEmails(data: ShopPartnershipFields): Promise<boolean> {
  const from = resendFrom();
  const opsTo = opsInbox();
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";

  if (!apiKey) {
    if (process.env.NODE_ENV === "development") {
      console.info("[shop-partnership] dev sans RESEND_API_KEY — message non envoyé", {
        to: opsTo,
        from: data.email,
      });
      return true;
    }
    return false;
  }

  if (!from || !opsTo) {
    console.error("[shop-partnership] OPS_ALERT_FROM ou OPS_ALERT_EMAIL manquant");
    return false;
  }

  const summary = buildTextSummary(data);

  const opsSent = await sendResendEmail({
    from,
    to: [opsTo],
    replyTo: [data.email],
    subject: `[DINGRY] Partenariat B2B — ${data.companyName} (${data.name})`,
    text: ["Demande via dingry.fr/partenariat", "", summary, "", `Répondre à : ${data.email}`].join("\n"),
  });

  const clientSent = await sendResendEmail({
    from,
    to: [data.email],
    replyTo: [DINGRY_CONTACT_EMAIL],
    subject: SHOP_PARTNERSHIP_CLIENT_SUBJECT,
    html: buildClientHtml(data),
    text: buildClientText(data),
  });

  return opsSent && clientSent;
}