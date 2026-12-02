"use client";

import { FormEvent, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DINGRY_CONTACT_EMAIL } from "@/lib/dingry-legal";
import { useTranslation } from "@/hooks/use-translation";
import { formatMessage } from "@/lib/i18n/messages";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

type DingryNewsletterFormProps = {
  /** Bloc footer : titres et champ email centrés dans la colonne. */
  align?: "start" | "center";
  /** Titre et champ email sur une même ligne (footer). */
  inline?: boolean;
};

export function DingryNewsletterForm({ align = "start", inline = false }: DingryNewsletterFormProps) {
  const { t } = useTranslation();
  const centered = align === "center";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sent">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) return;
    const subject = encodeURIComponent(t("newsletter.mailtoSubject"));
    const body = encodeURIComponent(formatMessage(t("newsletter.mailtoBody"), { email: trimmed }));
    window.location.href = `mailto:${DINGRY_CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setStatus("sent");
  }

  return (
    <div
      className={`dingry-newsletter flex w-full max-w-full ${
        inline ? "dingry-newsletter--inline flex-row flex-wrap items-center gap-x-3 gap-y-2" : "flex-col"
      } ${centered ? "justify-center text-center" : "justify-start text-left"} ${
        centered && !inline ? "items-center" : centered ? "" : "items-start"
      }`}
      aria-labelledby="dingry-newsletter-title"
    >
      <p
        id="dingry-newsletter-title"
        className={`dingry-newsletter-headline m-0 max-w-full ${
          centered ? "text-center" : "text-left"
        }`}
      >
        <span className="gold-text dingry-newsletter-headline__foil">
          <span className="dingry-newsletter-headline__title">{t("newsletter.title")}</span>
          <span className="dingry-newsletter-headline__sep" aria-hidden>
            {" "}
            ·{" "}
          </span>
          <span className="dingry-newsletter-headline__drop">{t("newsletter.subtitle")}</span>
        </span>
      </p>
      {status === "sent" ? (
        <p className="dingry-newsletter-thanks mt-3 text-[10px] tracking-[0.1em] text-white/65" role="status">
          {t("newsletter.thanks")}
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className={`flex shrink-0 ${inline ? "w-auto" : "mt-3 w-full"} ${
            centered ? "justify-center" : "justify-start"
          }`}
        >
          <div className="dingry-newsletter-field relative w-full min-w-[14rem] max-w-[22rem] sm:max-w-[26rem] md:max-w-[28rem]">
            <label className="sr-only" htmlFor="dingry-newsletter-email-input">
              {t("newsletter.emailSrOnly")}
            </label>
            <input
              id="dingry-newsletter-email-input"
              type="email"
              name="newsletter-email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("newsletter.emailPlaceholder")}
              className="dingry-contact-field dingry-newsletter-email dingry-newsletter-email--with-send w-full"
            />
            <button
              type="submit"
              className="dingry-newsletter-send"
              aria-label={t("newsletter.submit")}
            >
              <ArrowRight className="dingry-newsletter-send__icon" strokeWidth={2.25} aria-hidden />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
