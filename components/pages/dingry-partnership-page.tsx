"use client";

import Link from "next/link";
import { DingryLogo } from "@/components/atoms/dingry-logo";
import { DingryPartnershipForm } from "@/components/molecules/dingry-partnership-form";
import { DingryI18nProvider, useTranslation } from "@/hooks/use-translation";

function DingryPartnershipPageInner() {
  const { t } = useTranslation();

  return (
    <div className="dingry-contact-page dingry-partnership-page min-h-dvh bg-[#050505] text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-end">
            <Link
              href="/"
              className="text-[10px] font-normal uppercase tracking-[0.22em] text-white/45 transition-colors hover:text-white/80"
            >
              ← {t("partnership.back")}
            </Link>
          </div>
          <div className="mt-5 flex justify-center">
            <Link href="/" className="inline-flex shrink-0" aria-label="DINGRY">
              <DingryLogo
                className="h-12 w-auto max-w-[11rem] max-md:max-h-12 md:h-14 md:max-w-[13rem]"
                tone="on-dark"
              />
            </Link>
          </div>
        </div>

        <header className="mx-auto mb-10 max-w-3xl text-center lg:mb-12">
          <h1 className="gold-text text-xl font-semibold leading-snug tracking-[0.14em] uppercase sm:text-2xl sm:tracking-[0.16em]">
            {t("partnership.pageTitle")}
          </h1>
          <p className="mt-4 whitespace-pre-line text-sm font-normal leading-relaxed tracking-[0.03em] text-white">
            {t("partnership.pageLead")}
          </p>
        </header>

        <DingryPartnershipForm />
      </div>
    </div>
  );
}

export default function DingryPartnershipPage() {
  return (
    <DingryI18nProvider>
      <DingryPartnershipPageInner />
    </DingryI18nProvider>
  );
}