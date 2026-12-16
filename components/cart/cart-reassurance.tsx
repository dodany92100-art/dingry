"use client";

import { useTranslation } from "@/hooks/use-translation";

type CartReassuranceProps = {
  tone?: "dark" | "light";
  className?: string;
};

function PaymentMarksMono({ muted, paymentAria }: { muted: string; paymentAria: string }) {
  return (
    <ul className="mt-4 flex flex-wrap items-center justify-center gap-2" aria-label={paymentAria}>
      <li className={`flex h-8 items-center justify-center border px-2 ${muted}`} title="Visa">
        <svg viewBox="0 0 48 16" width="40" height="14" role="img" aria-label="Visa" className="opacity-80">
          <text
            x="0"
            y="13"
            fill="currentColor"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="13"
            fontWeight="700"
            fontStyle="italic"
            letterSpacing="0.5"
          >
            VISA
          </text>
        </svg>
      </li>
      <li className={`flex h-8 items-center justify-center border px-2 ${muted}`} title="Mastercard">
        <svg viewBox="0 0 88 16" width="76" height="14" role="img" aria-label="Mastercard" className="opacity-80">
          <text
            x="0"
            y="13"
            fill="currentColor"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="11"
            fontWeight="600"
            letterSpacing="0.3"
          >
            mastercard
          </text>
        </svg>
      </li>
      <li className={`flex h-8 items-center justify-center border px-2 ${muted}`} title="PayPal">
        <svg viewBox="0 0 56 16" width="48" height="14" role="img" aria-label="PayPal" className="opacity-80">
          <text
            x="0"
            y="13"
            fill="currentColor"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="12"
            fontWeight="700"
            fontStyle="italic"
          >
            PayPal
          </text>
        </svg>
      </li>
      <li className={`flex h-8 items-center justify-center border px-2 ${muted}`} title="Apple Pay">
        <svg viewBox="0 0 64 16" width="52" height="14" role="img" aria-label="Apple Pay" className="opacity-80">
          <path
            fill="currentColor"
            transform="translate(0 1) scale(0.85)"
            d="M14.2 6.3c.6-.8 1-1.8.9-2.8-1 .1-2.1.6-2.8 1.4-.6.7-1.1 1.8-.9 2.8 1.1.1 2.1-.5 2.8-1.4zM16.4 8c-1.5-.1-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.3 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-.1 2.9-2.3c.6-1.1.9-2.2 1.1-2.3-.1 0-2.3-.9-2.3-3.5 0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-.1 0-.2 0-.2.1z"
          />
          <text
            x="22"
            y="13"
            fill="currentColor"
            fontFamily="Arial, Helvetica, sans-serif"
            fontSize="11"
            fontWeight="600"
          >
            Pay
          </text>
        </svg>
      </li>
    </ul>
  );
}

export function CartReassurance({ tone = "dark", className = "" }: CartReassuranceProps) {
  const { t, tList } = useTranslation();
  const items = tList("cart.reassuranceItems");
  const isLight = tone === "light";
  const border = isLight ? "border-zinc-200" : "border-white/10";
  const eyebrow = isLight ? "text-zinc-400" : "text-white/35";
  const body = isLight ? "text-zinc-600" : "text-white/50";
  const bullet = isLight ? "bg-zinc-300" : "bg-white/25";
  const payMuted = isLight ? "border-zinc-200 text-zinc-700" : "border-white/12 text-white/55";

  return (
    <aside
      className={`border-t pt-5 ${border} ${className}`}
      aria-labelledby="dingry-cart-reassurance-title"
    >
      <p id="dingry-cart-reassurance-title" className={`text-[10px] tracking-[0.28em] uppercase ${eyebrow}`}>
        {t("cart.reassuranceEyebrow")}
      </p>
      <ul className={`mt-4 space-y-2.5 text-[11px] leading-relaxed tracking-wide ${body}`}>
        {items.map((line) => (
          <li key={line} className="flex gap-3">
            <span className={`mt-[0.45rem] h-px w-3 shrink-0 ${bullet}`} aria-hidden />
            <span>{line}</span>
          </li>
        ))}
      </ul>
      <PaymentMarksMono muted={payMuted} paymentAria={t("cart.paymentMethodsAria")} />
    </aside>
  );
}