export const SHOP_CONTACT_TOPICS = ["commande", "livraison", "retour", "autre"] as const;

export type ShopContactTopic = (typeof SHOP_CONTACT_TOPICS)[number];

export function isShopContactTopic(value: string): value is ShopContactTopic {
  return (SHOP_CONTACT_TOPICS as readonly string[]).includes(value);
}

const TOPIC_LABEL_FR: Record<ShopContactTopic, string> = {
  commande: "Commande",
  livraison: "Livraison",
  retour: "Retour",
  autre: "Autre",
};

export function shopContactTopicLabelFr(topic: ShopContactTopic): string {
  return TOPIC_LABEL_FR[topic];
}