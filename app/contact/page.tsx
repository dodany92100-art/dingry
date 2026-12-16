import type { Metadata } from "next";
import DingryContactPage from "@/components/pages/dingry-contact-page";

export const metadata: Metadata = {
  title: "Contact — DINGRY",
  description: "Écrivez à l'équipe DINGRY — réponse sous 24 h.",
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return <DingryContactPage />;
}