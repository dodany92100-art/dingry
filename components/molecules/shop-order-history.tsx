"use client";

import { shopOrderStatusBadgeClass } from "@/lib/admin/order-status";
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
    return <p className="dingry-auth-account-body font-normal text-[#161616]">Chargement de vos commandes…</p>;
  }
  if (error) {
    return <p className="dingry-auth-account-body font-normal text-[#b91c1c]">{error}</p>;
  }
  if (orders.length === 0) {
    return (
      <p className="dingry-auth-account-body font-normal text-[#161616]">
        Aucune commande PayPal rattachée à cet e-mail pour le moment. Un achat invité apparaît ici après
        paiement.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        <li key={order.id} className="rounded-2xl border border-[#161616]/10 bg-[#161616]/[0.03] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="dingry-auth-account-eyebrow font-normal">{formatDate(order.createdAt)}</p>
              <p className="mt-1 text-sm font-normal tabular-nums text-[#161616]">{formatTotal(order.total)}</p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-1 text-[10px] font-normal normal-case ${shopOrderStatusBadgeClass(order.status)}`}
            >
              {order.statusLabel}
            </span>
          </div>
          <p className="mt-2 text-[10px] font-normal leading-relaxed text-[#161616]/65">Réf. {order.id}</p>
          {order.trackingNumber ? (
            <p className="mt-2 rounded-xl border border-[#161616]/10 bg-white px-3 py-2 text-[10px] font-normal text-[#161616]/85">
              Suivi colis · <span className="text-[#161616]">{order.trackingNumber}</span>
            </p>
          ) : null}
          <ul className="mt-2 space-y-0.5 text-[10px] font-normal leading-relaxed text-[#161616]/75">
            {order.items.slice(0, 4).map((line) => (
              <li key={`${order.id}-${line}`}>{line}</li>
            ))}
            {order.items.length > 4 ? (
              <li className="text-[#161616]/50">+ {order.items.length - 4} article(s)</li>
            ) : null}
          </ul>
        </li>
      ))}
    </ul>
  );
}