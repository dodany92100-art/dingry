"use client";

import Link from "next/link";
import { DingryLogo } from "@/components/atoms/dingry-logo";
import { DingryContactForm } from "@/components/molecules/dingry-contact-form";
import { DingryI18nProvider, useTranslation } from "@/hooks/use-translation";

function DingryContactPageInner() {
  const { t } = useTranslation();

  return (
    <div className="dingry-contact-page min-h-dvh bg-[#050505] text-white">
      <div className="mx-auto w-full max-w-md px-6 py-10 sm:py-12">
        <div className="mb-6 flex justify-end">
          <Link
            href="/"
            className="text-[10px] font-normal uppercase tracking-[0.22em] text-white/45 transition-colors hover:text-white/80"
          >
            ← {t("contact.back")}
          </Link>
        </div>
        <div className="mb-4 flex justify-center">
          <DingryLogo className="h-9 w-auto max-w-[9rem] md:h-10" tone="on-dark" />
        </div>
        <p className="dingry-section-eyebrow dingry-gold-foil-text mb-7 text-left text-sm tracking-[0.32em]">
          {t("contact.pageEyebrow")}
        </p>
        <DingryContactForm variant="page" />
      </div>
    </div>
  );
}

export default function DingryContactPage() {
  return (
    <DingryI18nProvider>
      <DingryContactPageInner />
    </DingryI18nProvider>
  );
}