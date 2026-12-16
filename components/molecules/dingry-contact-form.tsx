"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { SHOP_CONTACT_SUCCESS_MESSAGE } from "@/lib/shop-contact-copy";
import {
  SHOP_CONTACT_TOPICS,
  type ShopContactTopic,
} from "@/lib/shop-contact-topics";
import { useTranslation } from "@/hooks/use-translation";

type DingryContactFormProps = {
  variant?: "page" | "modal";
  /** Modale footer : ouvre la politique RGPD sans quitter la vitrine. */
  onOpenPrivacy?: () => void;
  privacyHref?: string;
};

export function DingryContactForm({
  variant = "page",
  onOpenPrivacy,
  privacyHref = "/legal/rgpd",
}: DingryContactFormProps) {
  const { t } = useTranslation();
  const isModal = variant === "modal";
  const [topic, setTopic] = useState<ShopContactTopic>("commande");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sent || busy) return;
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/shop/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          name,
          email,
          orderNumber,
          message,
          consent,
          website,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : t("contact.errorGeneric"));
        return;
      }
      setSent(true);
    } catch {
      setError(t("contact.errorGeneric"));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <p
        className={`dingry-contact-success font-normal leading-relaxed tracking-[0.04em] ${
          isModal ? "text-sm text-white/80" : "mt-6 text-sm text-white/85"
        }`}
        role="status"
      >
        {SHOP_CONTACT_SUCCESS_MESSAGE}
      </p>
    );
  }

  const privacyLinkClass =
    "text-white/80 underline decoration-white/30 underline-offset-2 transition-colors hover:text-white";

  return (
    <form
      onSubmit={handleSubmit}
      className={`dingry-contact-form ${isModal ? "space-y-3" : "mt-5 space-y-3"}`}
      noValidate
    >
      <div role="radiogroup" aria-label={t("contact.topicAria")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SHOP_CONTACT_TOPICS.map((id) => {
          const active = topic === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTopic(id)}
              className={
                active
                  ? "dingry-contact-topic-pill dingry-contact-topic-pill--selected"
                  : "dingry-contact-topic-pill"
              }
            >
              <span className="dingry-contact-topic-pill__label">{t(`contact.topics.${id}`)}</span>
            </button>
          );
        })}
      </div>

      <label className="block">
        <span className="sr-only">{t("contact.name")}</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("contact.name")}
          required
          className="dingry-contact-field w-full"
        />
      </label>
      <label className="block">
        <span className="sr-only">{t("contact.email")}</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("contact.email")}
          required
          className="dingry-contact-field w-full"
        />
      </label>
      <label className="block">
        <span className="sr-only">{t("contact.orderNumber")}</span>
        <input
          type="text"
          name="orderNumber"
          autoComplete="off"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder={t("contact.orderNumber")}
          className="dingry-contact-field w-full"
        />
      </label>
      <label className="block">
        <span className="sr-only">{t("contact.message")}</span>
        <textarea
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("contact.message")}
          required
          rows={5}
          className="dingry-contact-field dingry-contact-field--area w-full resize-y"
        />
      </label>
      <label
        className={`flex items-start gap-2.5 font-normal leading-relaxed ${
          isModal ? "text-[11px] tracking-[0.03em] text-white/55" : "text-[11px] tracking-[0.03em] text-white/55"
        }`}
      >
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="dingry-contact-consent mt-0.5 shrink-0"
        />
        <span>
          {t("contact.consentBefore")}
          {onOpenPrivacy ? (
            <button type="button" onClick={onOpenPrivacy} className={privacyLinkClass}>
              {t("contact.consentLink")}
            </button>
          ) : (
            <Link href={privacyHref} className={privacyLinkClass} target="_blank" rel="noopener noreferrer">
              {t("contact.consentLink")}
            </Link>
          )}
          {t("contact.consentAfter")}
        </span>
      </label>
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
        <label>
          Site web
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>
      {error ? (
        <p className="text-[11px] leading-relaxed text-[#f87171]" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="dingry-contact-submit dingry-contact-submit--gold dingry-contact-gold-plaque w-full"
      >
        <span className="dingry-contact-gold-plaque__label">
          {busy ? t("contact.submitting") : t("contact.submit")}
        </span>
      </button>
    </form>
  );
}