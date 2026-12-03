import { DINGRY_LOGO_URL } from "@/lib/dingry-brand";
import { cn } from "@/lib/utils";

/** Wordmark en-tête documents légaux (modale vitrine, pages /legal). */
export function LegalDocumentLetterhead({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element — wordmark R2 alpha, hors Next/Image (URL absolue)
    <img
      src={DINGRY_LOGO_URL}
      alt="DINGRY Paris"
      className={cn(
        "dingry-legal-letterhead-logo dingry-logo-on-light block h-8 w-auto max-w-[7.75rem] shrink-0 object-contain object-right md:h-9",
        className,
      )}
      decoding="async"
    />
  );
}