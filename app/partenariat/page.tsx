import type { Metadata } from "next";
import DingryPartnershipPage from "@/components/pages/dingry-partnership-page";

export const metadata: Metadata = {
  title: "Partenariat B2B — DINGRY",
  description:
    "Devenez distributeur ou revendeur DINGRY. Demande de partenariat — réponse sous 24 h.",
  robots: { index: true, follow: true },
};

export default function PartenariatPage() {
  return <DingryPartnershipPage />;
}