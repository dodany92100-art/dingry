import { CATALOG_BRAND_BAND_LOGO_ASSETS } from "@/lib/catalog-brand-logos";
import { cn } from "@/lib/utils";

/** Wordmark en-tête documents légaux (modale vitrine, pages /legal). */
export function LegalDocumentLetterhead({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element — hors filtre footer ; fichier validé
    <img
      src={CATALOG_BRAND_BAND_LOGO_ASSETS.dingry}
      alt="DINGRY Paris"
      className={cn(
        "dingry-legal-letterhead-logo block h-8 w-auto max-w-[7.75rem] shrink-0 object-contain object-right md:h-9",
        className,
      )}
      decoding="async"
    />
  );
}