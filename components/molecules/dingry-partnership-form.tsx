"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import {
  parseShopPartnershipBody,
  SHOP_PARTNERSHIP_MESSAGE_MAX_LENGTH,
  SHOP_PARTNERSHIP_MESSAGE_MIN_LENGTH,
} from "@/lib/shop-partnership-parse";
import { readShopPartnershipFormPayload } from "@/lib/shop-partnership-form-payload";
import { SHOP_PARTNERSHIP_ACTIVITY_TYPES } from "@/lib/shop-partnership-types";
import { useTranslation } from "@/hooks/use-translation";

const fieldClass = "dingry-contact-field w-full";
const selectClass = "dingry-contact-field dingry-contact-field--select w-full";

const PARTNERSHIP_BENEFIT_IDS = ["pricing", "catalog", "support", "logistics"] as const;
type PartnershipBenefitId = (typeof PARTNERSHIP_BENEFIT_IDS)[number];

const PARTNERSHIP_BENEFIT_GOLD_GRADIENT_ID = "dingry-partnership-benefit-gold";

const benefitIconClass = "dingry-partnership-benefit-icon-svg h-6 w-6 shrink-0";
const benefitStroke = {
  stroke: `url(#${PARTNERSHIP_BENEFIT_GOLD_GRADIENT_ID})`,
  strokeWidth: 1.15,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const benefitCircleStroke = { stroke: `url(#${PARTNERSHIP_BENEFIT_GOLD_GRADIENT_ID})`, strokeWidth: 1.15 };

function PartnershipBenefitGoldDefs() {
  return (
    <svg width="0" height="0" className="pointer-events-none absolute overflow-hidden" aria-hidden>
      <defs>
        <linearGradient id={PARTNERSHIP_BENEFIT_GOLD_GRADIENT_ID} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bf953f" />
          <stop offset="25%" stopColor="#fcf6ba" />
          <stop offset="50%" stopColor="#b38728" />
          <stop offset="75%" stopColor="#fbf5b7" />
          <stop offset="100%" stopColor="#aa771c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function PartnershipBenefitIcon({ id }: { id: PartnershipBenefitId }) {
  const props = { className: benefitIconClass, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true as const };
  switch (id) {
    case "pricing":
      return (
        <svg {...props}>
          <path
            d="M7 5.5h6.5L18 10v8.5a1.25 1.25 0 0 1-1.25 1.25H7A1.25 1.25 0 0 1 5.75 18.5V6.75A1.25 1.25 0 0 1 7 5.5Z"
            {...benefitStroke}
          />
          <circle cx="9" cy="9" r="1" {...benefitCircleStroke} />
        </svg>
      );
    case "catalog":
      return (
        <svg {...props}>
          <path d="M5 7.5c0-1 .8-1.8 1.8-1.8H11v14.6H6.8A1.8 1.8 0 0 1 5 18.5V7.5Z" {...benefitStroke} />
          <path d="M13 5.7h4.2c1 0 1.8.8 1.8 1.8v11.2c0 1-.8 1.8-1.8 1.8H13V5.7Z" {...benefitStroke} />
          <path d="M11 5.7v14.6" {...benefitStroke} />
          <path d="M7.2 9h2.3M7.2 12h2.3M15 9h2.3M15 12h2.3" {...benefitStroke} />
        </svg>
      );
    case "support":
      return (
        <svg {...props}>
          <path
            d="M8.2 9.2a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8Z"
            {...benefitStroke}
          />
          <path d="M10.4 9.2h8.1v1.65h-2.45v2.05h-2.05v-3.7Z" {...benefitStroke} />
        </svg>
      );
    case "logistics":
      return (
        <svg {...props}>
          <path d="M3.5 9h10.5v7H3.5V9Z" {...benefitStroke} />
          <path d="M14 11.5h3.3L20 15v3h-6v-6.5Z" {...benefitStroke} />
          <circle cx="7" cy="17.5" r="1.5" {...benefitCircleStroke} />
          <circle cx="17" cy="17.5" r="1.5" {...benefitCircleStroke} />
        </svg>
      );
  }
}

function PartnershipBenefitLine({ id }: { id: PartnershipBenefitId }) {
  const { t } = useTranslation();
  const title = t(`partnership.benefits.${id}.title`);
  const body = t(`partnership.benefits.${id}.body`);
  const hasBody = typeof body === "string" && body.trim().length > 0;

  return (
    <li className="flex items-center gap-3">
      <PartnershipBenefitIcon id={id} />
      <p className="text-[11px] font-normal uppercase leading-snug tracking-[0.12em] text-white">
        <span className="font-semibold">{title}</span>
        {hasBody ? <span className="font-normal text-white/90"> ({body})</span> : null}
      </p>
    </li>
  );
}

export function DingryPartnershipForm() {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const [formRevision, setFormRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const formSync = { message };

  function syncStateFromForm(form: HTMLFormElement) {
    const payload = readShopPartnershipFormPayload(form, formSync);
    setMessage(payload.message);
    setFormRevision((value) => value + 1);
  }

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const syncFromDom = () => syncStateFromForm(form);
    form.addEventListener("input", syncFromDom);
    form.addEventListener("change", syncFromDom);
    const timers = [120, 450, 1200].map((ms) => window.setTimeout(syncFromDom, ms));
    return () => {
      form.removeEventListener("input", syncFromDom);
      form.removeEventListener("change", syncFromDom);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  void formRevision;

  const validation = parseShopPartnershipBody(readShopPartnershipFormPayload(formRef.current, formSync));
  const canSubmit = validation.ok;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const checked = parseShopPartnershipBody(readShopPartnershipFormPayload(formRef.current, formSync));
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/shop/partnership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checked.data),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : t("partnership.errorGeneric"));
        return;
      }
      setSent(true);
    } catch {
      setError(t("partnership.errorGeneric"));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <p className="dingry-contact-success whitespace-pre-line text-sm font-normal leading-relaxed tracking-[0.04em] text-white" role="status">
        {t("partnership.successMessage")}
      </p>
    );
  }

  const privacyLinkClass =
    "text-white underline decoration-white/40 underline-offset-2 transition-colors hover:decoration-white/70";

  const benefitKeys = PARTNERSHIP_BENEFIT_IDS;

  return (
    <div className="dingry-partnership-layout relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
      <PartnershipBenefitGoldDefs />
      <aside className="mt-[calc(3*1lh)] min-w-0">
        <h2 className="gold-text mb-6 text-left text-lg font-semibold tracking-[0.04em]">
          {t("partnership.benefitsTitle")}
        </h2>
        <ul className="space-y-4">
          {benefitKeys.map((id) => (
            <PartnershipBenefitLine key={id} id={id} />
          ))}
        </ul>
        <p className="dingry-partnership-guarantee dingry-partnership-frame mt-[calc(2rem+1lh)] inline-flex items-center gap-3 px-4 py-3 text-xs font-medium leading-snug tracking-[0.04em]">
          <svg className="dingry-partnership-benefit-icon-svg h-[1.125rem] w-[1.125rem] shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden>
            <rect x="2.5" y="2.5" width="15" height="15" rx="2" stroke={`url(#${PARTNERSHIP_BENEFIT_GOLD_GRADIENT_ID})`} strokeWidth="1.2" />
            <path
              d="M6 10.2 8.4 12.6 14 7"
              stroke={`url(#${PARTNERSHIP_BENEFIT_GOLD_GRADIENT_ID})`}
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="gold-text">{t("partnership.guaranteeBadge")}</span>
        </p>
        <p className="mt-6 text-xs font-medium leading-snug tracking-[0.04em] text-white">
          {t("partnership.questionPrefix")}{" "}
          <a href="mailto:contact@dingry.com" className="text-white underline decoration-white/40 underline-offset-2 hover:text-white">
            contact@dingry.com
          </a>
        </p>
      </aside>

      <div className="dingry-partnership-form-panel dingry-partnership-frame min-w-0 p-5 sm:p-6 md:p-7">
        <h2 className="gold-text mb-6 text-center text-sm font-semibold tracking-[0.2em] uppercase">
          {t("partnership.formTitle")}
        </h2>
        <form ref={formRef} onSubmit={handleSubmit} className="dingry-partnership-form space-y-5">
          <fieldset className="space-y-3 border-0 p-0">
            <legend className="dingry-partnership-section-title gold-text mb-2 w-full text-left text-[10px] font-normal uppercase tracking-[0.18em]">
              {t("partnership.sections.contact")}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="sr-only">{t("partnership.fields.name")}</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder={t("partnership.fields.name")}
                  required
                  minLength={2}
                  maxLength={120}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="sr-only">{t("partnership.fields.role")}</span>
                <input
                  type="text"
                  name="role"
                  autoComplete="organization-title"
                  placeholder={t("partnership.fields.role")}
                  required
                  minLength={2}
                  maxLength={80}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="sr-only">{t("partnership.fields.phone")}</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder={t("partnership.fields.phone")}
                  required
                  maxLength={28}
                  className={fieldClass}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="sr-only">{t("partnership.fields.email")}</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder={t("partnership.fields.email")}
                  required
                  maxLength={180}
                  className={fieldClass}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-0 p-0">
            <legend className="dingry-partnership-section-title gold-text mb-2 w-full text-left text-[10px] font-normal uppercase tracking-[0.18em]">
              {t("partnership.sections.company")}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="sr-only">{t("partnership.fields.companyName")}</span>
                <input
                  type="text"
                  name="companyName"
                  autoComplete="organization"
                  placeholder={t("partnership.fields.companyName")}
                  required
                  minLength={2}
                  maxLength={120}
                  className={fieldClass}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="sr-only">{t("partnership.fields.websiteOrSocial")}</span>
                <input
                  type="text"
                  name="websiteOrSocial"
                  autoComplete="url"
                  placeholder={t("partnership.fields.websiteOrSocial")}
                  maxLength={200}
                  className={fieldClass}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="sr-only">{t("partnership.fields.activityType")}</span>
                <select
                  name="activityType"
                  defaultValue="boutique_independante"
                  required
                  className={selectClass}
                >
                  {SHOP_PARTNERSHIP_ACTIVITY_TYPES.map((id) => (
                    <option key={id} value={id}>
                      {t(`partnership.activityTypes.${id}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-0 p-0">
            <legend className="dingry-partnership-section-title gold-text mb-2 w-full text-left text-[10px] font-normal uppercase tracking-[0.18em]">
              {t("partnership.sections.project")}
            </legend>
            <label className="block">
              <span className="sr-only">{t("partnership.fields.message")}</span>
              <textarea
                name="message"
                placeholder={t("partnership.fields.message")}
                required
                minLength={SHOP_PARTNERSHIP_MESSAGE_MIN_LENGTH}
                maxLength={SHOP_PARTNERSHIP_MESSAGE_MAX_LENGTH}
                rows={5}
                className="dingry-contact-field dingry-contact-field--area w-full resize-y"
              />
              <div className="mt-1.5 flex justify-end text-[10px] text-white/60">
                <span aria-live="polite">
                  {t("partnership.messageCount", {
                    current: message.length,
                    max: SHOP_PARTNERSHIP_MESSAGE_MAX_LENGTH,
                  })}
                </span>
              </div>
            </label>
          </fieldset>

          <label className="flex items-start gap-2.5 text-[11px] leading-relaxed tracking-[0.03em] text-white">
            <input
              type="checkbox"
              name="consent"
              required
              className="dingry-contact-consent mt-0.5 shrink-0"
            />
            <span>
              {t("partnership.consentBefore")}
              <Link href="/legal/rgpd" className={privacyLinkClass} target="_blank" rel="noopener noreferrer">
                {t("partnership.consentLink")}
              </Link>
              {t("partnership.consentAfter")}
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
            disabled={busy || !canSubmit}
            className="dingry-contact-submit dingry-contact-submit--gold dingry-contact-gold-plaque mx-auto block w-full max-w-md px-6"
          >
            <span className="dingry-contact-gold-plaque__label">{busy ? t("partnership.submitting") : t("partnership.submit")}</span>
          </button>
          <p className="text-center text-[10px] leading-relaxed text-white/45">{t("partnership.dataNotice")}</p>
        </form>
      </div>
    </div>
  );
}