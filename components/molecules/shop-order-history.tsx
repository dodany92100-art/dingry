"use client";

import { shopOrderStatusBadgeClassAccount } from "@/lib/admin/order-status";
import type { ShopCustomerOrder } from "@/lib/shop/customer-orders";

function formatTotal(euros: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(euros);
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date);
}

type ShopOrderHistoryProps = {
  orders: ShopCustomerOrder[];
  loading: boolean;
  error: string | null;
};

export function ShopOrderHistory({ orders, loading, error }: ShopOrderHistoryProps) {
  if (loading) {
    return <p className="dingry-auth-account-body">Chargement de vos commandes…</p>;
  }
  if (error) {
    return <p className="dingry-auth-account-body text-[#b91c1c]">{error}</p>;
  }
  if (orders.length === 0) {
    return (
      <p className="dingry-auth-account-body">
        Aucune commande PayPal rattachée à cet e-mail pour le moment. Un achat invité apparaît ici après
        paiement.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        <li key={order.id} className="dingry-auth-account-order rounded-2xl border border-black/10 bg-black/[0.02] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="dingry-auth-account-eyebrow">{formatDate(order.createdAt)}</p>
              <p className="dingry-auth-account-amount mt-1 tabular-nums">{formatTotal(order.total)}</p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] normal-case ${shopOrderStatusBadgeClassAccount(order.status)}`}
            >
              {order.statusLabel}
            </span>
          </div>
          <p className="dingry-auth-account-meta mt-2">Réf. {order.id}</p>
          {order.trackingNumber ? (
            <p className="dingry-auth-account-meta mt-2 rounded-xl border border-black/10 bg-white px-3 py-2">
              Suivi colis · {order.trackingNumber}
            </p>
          ) : null}
          <ul className="dingry-auth-account-lines mt-2 space-y-0.5">
            {order.items.slice(0, 4).map((line) => (
              <li key={`${order.id}-${line}`}>{line}</li>
            ))}
            {order.items.length > 4 ? (
              <li>+ {order.items.length - 4} article(s)</li>
            ) : null}
          </ul>
        </li>
      ))}
    </ul>
  );
}