/** Informations légales DINGRY — marque exploitée par RTS MUSIC (questionnaire lancement + Kbis). */

export const DINGRY_BRAND_NAME = "DINGRY Paris";
export const DINGRY_SITE_DOMAIN = "dingry.fr";
export const DINGRY_CONTACT_EMAIL = "contact@dingry.com";
export const DINGRY_CONTACT_PHONE = "+33 1 42 00 00 00";

export const DINGRY_COMPANY = {
  legalName: "RTS MUSIC",
  legalForm: "Société par actions simplifiée (SAS)",
  shareCapitalEur: "1 000",
  siren: "830 347 159",
  rcs: "RCS Nanterre",
  registeredOffice: "92130 Issy-les-Moulineaux, France",
  createdAt: "19 juin 2017",
} as const;

export const DINGRY_MEDIATOR =
  "En l’absence de désignation définitive : CM2C (www.cm2c.net) ou SAS Médiation Solution (www.mediation-solution.net), selon le litige.";

export const DINGRY_REASSURANCE_LINE =
  "Livraison selon transporteur · rétractation 14 j · pièces numérotées.";

export const DINGRY_LEGAL_CLOSING = "DINGRY – Des pièces, pas des compromis.";

const DINGRY_LEGAL_DOC_BRAND_LINE = `${DINGRY_BRAND_NAME} — ${DINGRY_SITE_DOMAIN}` as const;

/** Sous-titre documents légaux (ligne marque uniquement, sans version / MAJ). */
export function dingryLegalDocSubtitleFr(brandLine: string = DINGRY_LEGAL_DOC_BRAND_LINE): string {
  return brandLine;
}

export function dingryLegalDocSubtitleEn(brandLine: string = DINGRY_LEGAL_DOC_BRAND_LINE): string {
  return brandLine;
}

export const DINGRY_LEGAL_SUBTITLE = dingryLegalDocSubtitleFr();
