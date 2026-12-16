import Link from "next/link";
import { notFound } from "next/navigation";
import { LegalDocumentLetterhead } from "@/components/atoms/legal-document-letterhead";
import { DINGRY_LEGAL_CLOSING } from "@/lib/dingry-legal";
import { LEGAL_DOCUMENTS, type LegalDocId } from "@/lib/legal-placeholders";

const CLOSING_DOCS = new Set<LegalDocId>(["cgv", "rgpd", "retours", "livraison"]);

const DOCS: LegalDocId[] = ["mentions", "cgv", "expedition", "livraison", "rgpd", "retours"];

type PageProps = { params: Promise<{ doc: string }> };

function isLegalDocId(value: string): value is LegalDocId {
  return DOCS.includes(value as LegalDocId);
}

export function generateStaticParams() {
  return DOCS.map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: PageProps) {
  const { doc } = await params;
  if (!isLegalDocId(doc)) return {};
  return {
    title: `${LEGAL_DOCUMENTS[doc].title} — DINGRY`,
    robots: { index: false, follow: false },
  };
}

export default async function LegalDocPage({ params }: PageProps) {
  const { doc } = await params;
  if (!isLegalDocId(doc)) notFound();
  const content = LEGAL_DOCUMENTS[doc];

  return (
    <article>
      <header className="relative mb-2 min-h-10">
        <Link
          href="/"
          className="text-[10px] font-normal uppercase tracking-[0.22em] text-black/45 transition hover:text-black"
        >
          ← Boutique
        </Link>
        <div className="absolute right-0 top-0">
          <LegalDocumentLetterhead />
        </div>
      </header>
      <h1 className="mt-6 text-lg font-bold uppercase tracking-[0.06em] text-[#161616] md:text-xl">
        {content.title}
      </h1>
      <p className="mt-2 text-justify text-sm font-normal text-black/50">{content.subtitle}</p>
      <div className="mt-8 space-y-6">
        {content.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-black/75">
              {section.heading}
            </h2>
            <p className="mt-2 text-justify text-sm font-normal leading-relaxed text-black/65">{section.body}</p>
          </section>
        ))}
      </div>
      {CLOSING_DOCS.has(doc) ? (
        <p className="mt-8 border-t border-black/12 pt-4 text-justify text-sm font-normal text-black/80">
          {DINGRY_LEGAL_CLOSING}
        </p>
      ) : null}
    </article>
  );
}
