"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { prepareProductImage } from "@/lib/client/prepare-product-image";
import {
  parseShopContactBody,
  SHOP_CONTACT_MESSAGE_MAX_LENGTH,
  SHOP_CONTACT_MESSAGE_MIN_LENGTH,
} from "@/lib/shop-contact-parse";
import {
  SHOP_CONTACT_PHOTO_MAX_BYTES,
  SHOP_CONTACT_PHOTO_MAX_EDGE,
  SHOP_CONTACT_PHOTO_MAX_LABEL,
  SHOP_CONTACT_PHOTO_MAX_SOURCE_BYTES,
  SHOP_CONTACT_PHOTO_MAX_SOURCE_LABEL,
} from "@/lib/shop-contact-photo-limits";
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
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [domSyncTick, setDomSyncTick] = useState(0);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  function readPayloadFromForm(form: HTMLFormElement | null) {
    if (!form) {
      return {
        topic,
        name,
        email,
        orderNumber,
        message,
        consent,
        website,
        photoBase64: "",
        photoFileName: "",
      };
    }
    const fd = new FormData(form);
    return {
      topic,
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      orderNumber: String(fd.get("orderNumber") ?? ""),
      message: String(fd.get("message") ?? ""),
      consent,
      website: String(fd.get("website") ?? ""),
      photoBase64: "",
      photoFileName: "",
    };
  }

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const syncFromDom = () => {
      const fd = new FormData(form);
      setName(String(fd.get("name") ?? ""));
      setEmail(String(fd.get("email") ?? ""));
      setOrderNumber(String(fd.get("orderNumber") ?? ""));
      setMessage(String(fd.get("message") ?? ""));
      setDomSyncTick((value) => value + 1);
    };
    form.addEventListener("input", syncFromDom);
    form.addEventListener("change", syncFromDom);
    const timers = [120, 450, 1200].map((ms) => window.setTimeout(syncFromDom, ms));
    return () => {
      form.removeEventListener("input", syncFromDom);
      form.removeEventListener("change", syncFromDom);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  void domSyncTick;

  const validationPayload = readPayloadFromForm(formRef.current);
  const contactValidation = parseShopContactBody(validationPayload);
  const canSubmit =
    contactValidation.ok && !photoBusy && (photo ? !photoError : true);

  async function handlePhotoSelect(file: File | null) {
    setPhotoError(null);
    if (!file) return;
    setPhotoBusy(true);
    try {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      const webp = await prepareProductImage(file, {
        maxSourceBytes: SHOP_CONTACT_PHOTO_MAX_SOURCE_BYTES,
        maxSourceLabel: SHOP_CONTACT_PHOTO_MAX_SOURCE_LABEL,
        maxOutputBytes: SHOP_CONTACT_PHOTO_MAX_BYTES,
        maxOutputLabel: SHOP_CONTACT_PHOTO_MAX_LABEL,
        maxEdge: SHOP_CONTACT_PHOTO_MAX_EDGE,
      });
      setPhoto(webp);
      setPhotoPreviewUrl(URL.createObjectURL(webp));
    } catch (err) {
      setPhoto(null);
      setPhotoPreviewUrl(null);
      setPhotoError(err instanceof Error ? err.message : t("contact.errorGeneric"));
    } finally {
      setPhotoBusy(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  }

  function clearPhoto() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhoto(null);
    setPhotoPreviewUrl(null);
    setPhotoError(null);
    if (photoInputRef.current) photoInputRef.current.value = "";
  }

  async function fileToBase64(file: File): Promise<string> {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sent || busy) return;
    setError(null);
    let photoBase64 = "";
    let photoFileName = "";
    if (photo) {
      photoBase64 = await fileToBase64(photo);
      photoFileName = photo.name;
    }
    const checked = parseShopContactBody({
      ...readPayloadFromForm(event.currentTarget),
      photoBase64,
      photoFileName,
    });
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/shop/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: checked.data.topic,
          name: checked.data.name,
          email: checked.data.email,
          orderNumber: checked.data.orderNumber,
          message: checked.data.message,
          consent: checked.data.consent,
          website: checked.data.website,
          photoBase64: checked.data.photo?.contentBase64 ?? "",
          photoFileName: checked.data.photo?.fileName ?? "",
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
        className={`dingry-contact-success whitespace-pre-line font-normal leading-relaxed tracking-[0.04em] ${
          isModal ? "text-sm text-white" : "mt-6 text-sm text-white"
        }`}
        role="status"
      >
        {t("contact.successMessage")}
      </p>
    );
  }

  const privacyLinkClass =
    "text-white/80 underline decoration-white/30 underline-offset-2 transition-colors hover:text-white";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className={`dingry-contact-form ${isModal ? "space-y-3" : "mt-8 space-y-3"}`}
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
                  ? "dingry-contact-topic-pill dingry-contact-topic-pill--selected dingry-gold-pill-btn"
                  : "dingry-contact-topic-pill"
              }
            >
              <span
                className={
                  active
                    ? "dingry-contact-topic-pill__label gold-text"
                    : "dingry-contact-topic-pill__label"
                }
              >
                {t(`contact.topics.${id}`)}
              </span>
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
          minLength={2}
          maxLength={120}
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
          maxLength={180}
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
          maxLength={48}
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
          minLength={SHOP_CONTACT_MESSAGE_MIN_LENGTH}
          maxLength={SHOP_CONTACT_MESSAGE_MAX_LENGTH}
          rows={5}
          className="dingry-contact-field dingry-contact-field--area w-full resize-y"
        />
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-normal tracking-[0.04em] text-white/75">
          <span>{t("contact.messageLimit")}</span>
          <span aria-live="polite">
            {t("contact.messageCount", {
              current: message.length,
              max: SHOP_CONTACT_MESSAGE_MAX_LENGTH,
            })}
          </span>
        </div>
      </label>
      <div className="dingry-contact-photo mb-4 space-y-2">
        <input
          ref={photoInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            void handlePhotoSelect(file);
          }}
        />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <button
            type="button"
            disabled={photoBusy}
            onClick={() => photoInputRef.current?.click()}
            className="dingry-contact-photo-add dingry-gold-pill-btn min-h-9 shrink-0 rounded-full px-4 text-[9px] font-normal uppercase tracking-[0.14em]"
          >
            <span className="gold-text">{t("contact.addPhoto")}</span>
          </button>
          {photo ? (
            <button
              type="button"
              onClick={clearPhoto}
              className="shrink-0 text-[10px] font-normal uppercase tracking-[0.12em] text-white/70 underline decoration-white/25 underline-offset-2 hover:text-white"
            >
              {t("contact.removePhoto")}
            </button>
          ) : null}
        </div>
        {photoPreviewUrl ? (
          <img
            src={photoPreviewUrl}
            alt={t("contact.photoAlt")}
            className="dingry-contact-photo-preview max-h-28 w-auto max-w-full rounded-md border border-white/15 object-contain"
          />
        ) : null}
        {photoError ? (
          <p className="text-[11px] leading-relaxed text-[#f87171]" role="alert">
            {photoError}
          </p>
        ) : null}
      </div>
      <label
        className="flex items-start gap-2.5 font-normal leading-relaxed text-[11px] tracking-[0.03em] text-white"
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
      {!canSubmit && !busy && !contactValidation.ok ? (
        <p className="text-center text-[10px] leading-relaxed tracking-[0.03em] text-white/60">
          {contactValidation.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy || !canSubmit}
        aria-disabled={busy || !canSubmit}
        className={`dingry-contact-submit dingry-contact-submit--gold dingry-contact-gold-plaque ${
          isModal ? "w-full" : "mx-auto block w-fit min-w-[11rem] px-8"
        }`}
      >
        <span className="dingry-contact-gold-plaque__label">
          {busy ? t("contact.submitting") : t("contact.submit")}
        </span>
      </button>
    </form>
  );
}