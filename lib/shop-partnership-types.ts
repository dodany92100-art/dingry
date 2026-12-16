export const SHOP_PARTNERSHIP_ACTIVITY_TYPES = [
  "boutique_independante",
  "chaine",
  "ecommerce",
  "grossiste",
  "autres",
] as const;

export type ShopPartnershipActivityType = (typeof SHOP_PARTNERSHIP_ACTIVITY_TYPES)[number];

export const SHOP_PARTNERSHIP_STORE_COUNTS = ["1-5", "6-20", "21-50", "50+"] as const;

export type ShopPartnershipStoreCount = (typeof SHOP_PARTNERSHIP_STORE_COUNTS)[number];

export function isShopPartnershipActivityType(value: string): value is ShopPartnershipActivityType {
  return (SHOP_PARTNERSHIP_ACTIVITY_TYPES as readonly string[]).includes(value);
}

export function isShopPartnershipStoreCount(value: string): value is ShopPartnershipStoreCount {
  return (SHOP_PARTNERSHIP_STORE_COUNTS as readonly string[]).includes(value);
}

export function shopPartnershipActivityLabelFr(id: ShopPartnershipActivityType): string {
  const labels: Record<ShopPartnershipActivityType, string> = {
    boutique_independante: "Boutique physique indépendante",
    chaine: "Chaîne de magasins",
    ecommerce: "Site e-commerce",
    grossiste: "Grossiste / importateur",
    autres: "Autres",
  };
  return labels[id];
}

export function shopPartnershipStoreCountLabelFr(id: ShopPartnershipStoreCount): string {
  const labels: Record<ShopPartnershipStoreCount, string> = {
    "1-5": "1 à 5",
    "6-20": "6 à 20",
    "21-50": "21 à 50",
    "50+": "50 et plus",
  };
  return labels[id];
}