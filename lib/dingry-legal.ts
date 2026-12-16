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

/** Date affichée colonne « Légal » du footer (jj/mm/aaaa). */
export const DINGRY_LEGAL_FOOTER_MAJ_DATE = "16/12/2026" as const;

/** Ligne de révision jj/mm/aaaa (documents légaux FR + footer). */
export function dingryLegalVersionMajFr(dateDdMmYyyy: string): string {
  return `Version MAJ le ${dateDdMmYyyy}`;
}

export function dingryLegalVersionMajEn(dateDdMmYyyy: string): string {
  return `Version updated ${dateDdMmYyyy}`;
}

export function dingryLegalDocSubtitleFr(
  dateDdMmYyyy: string,
  brandLine: string = DINGRY_LEGAL_DOC_BRAND_LINE,
): string {
  return `${brandLine} · ${dingryLegalVersionMajFr(dateDdMmYyyy)}`;
}

export function dingryLegalDocSubtitleEn(
  dateDdMmYyyy: string,
  brandLine: string = DINGRY_LEGAL_DOC_BRAND_LINE,
): string {
  return `${brandLine} · ${dingryLegalVersionMajEn(dateDdMmYyyy)}`;
}

export const DINGRY_LEGAL_SUBTITLE =
  `${dingryLegalVersionMajFr("05/11/2026")}. Directeur de la publication et médiateur définitifs à confirmer par la marque.`;
