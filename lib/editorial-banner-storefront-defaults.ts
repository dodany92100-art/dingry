import type { EditorialBannerId } from "@/lib/editorial-sections";

export type ShopStorefrontEditorialBannerFields = {
  title: string;
  lead: string;
  kickerRight: string;
  bodyRight: string;
  hookLeft: string;
  bodySignOff: string;
};

export type ShopStorefrontEditorialBannersCopy = Record<
  EditorialBannerId,
  ShopStorefrontEditorialBannerFields
>;

/** Textes d’origine FR (alignés sur `locales/fr-shop.json`). */
export const DEFAULT_SHOP_STOREFRONT_EDITORIAL_BANNERS: ShopStorefrontEditorialBannersCopy = {
  dingry: {
    title: "LE LUXE EST DANS L'ATTITUDE",
    lead: "Une philosophie libre et engagée, née d'un parcours indépendant.",
    kickerRight: "L'IDENTITÉ DINGRY",
    bodyRight:
      "DINGRY incarne une maison de mode Parisienne qui lie streetwear, savoir-faire et storytelling culturel. Une signature sans compromis, où chaque pièce porte l'attitude avant le label.",
    hookLeft: "",
    bodySignOff: "",
  },
  rockTheStreet: {
    title: "À LA CROISÉE DES RUES,\nDES STYLES ET DES CULTURES",
    lead: "Crossroad of streets, styles & cultures",
    hookLeft: "",
    kickerRight: "C'EST DE L'ART AVEC UN GRAND X",
    bodyRight:
      "Le X symbolise le point de rencontre entre les différences, les influences et les identités.\n\nC'est sous l'égide de ce X que ROCKTHESTREET a pour vocation de rassembler. Parce que l'union fait la force et que le mélange fait la richesse.\n\nROCKTHESTREET t'accepte avec tes différences, valorise ta singularité et célèbre ta liberté d'expression.\n\nROCKTHESTREET fédère les esprits libres, les passionnés, les visionnaires, celles et ceux qui osent entreprendre, créer et repousser les frontières.\n\nPlus qu'une marque, c'est un état d'esprit, un mouvement qui puise son énergie dans la diversité et sa force dans la créativité.\n\nROCKTHESTREET, c'est de la musique, du sport, du cinéma, de la mode, de la danse et de la culture urbaine.\n\nC'est de l'ART avec un grand X.",
    bodySignOff: "",
  },
  fyma: {
    title: "FUCK YOU MON AMOUR",
    lead: "L'ÉLÉGANCE DE L'INSOLENCE",
    kickerRight: "",
    hookLeft: "",
    bodyRight:
      '"Fuck you", ce n\'est pas renier l\'amour.\nC\'est lui parler franchement.\nC\'est refuser de mentir sur ce qu\'il est.\nCe slogan s\'adresse à ceux qui aiment sans filtre.\nÀ ceux qui ont aimé trop fort.\nÀ ceux qui savent que l\'amour n\'est pas fragile — il est brutal, profond, vivant.',
    bodySignOff: "Fuck You Mon Amour",
  },
};

export const EDITORIAL_BANNER_IDS = ["dingry", "rockTheStreet", "fyma"] as const satisfies readonly EditorialBannerId[];