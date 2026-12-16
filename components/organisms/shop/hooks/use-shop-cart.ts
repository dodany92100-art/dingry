"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { ShopProduct } from "@/lib/catalog";
import {
  consumeCheckoutConfirmation,
  readStoredCart,
  writeStoredCart,
  type CheckoutConfirmation,
} from "@/lib/checkout-draft";
import {
  addCartLine,
  addPersonalizedCartLine,
  cartItemCount,
  cartSubtotal,
  removeCartLine,
  updateCartLineQuantity,
  updateCartLineSize,
  type CartLine,
} from "@/lib/shop-view";

/** Panier (localStorage via lib/checkout-draft), tiroir et confirmation de retour de paiement. */
export function useShopCart() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<CheckoutConfirmation | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const itemsRef = useRef<CartLine[]>(items);
  itemsRef.current = items;

  // Retour de /checkout (confirmation) ou panier sauvegardé.
  useEffect(() => {
    const returned = consumeCheckoutConfirmation();
    if (returned) {
      writeStoredCart([]);
      setItems([]);
      setConfirmation(returned);
      setToastVisible(true);
      setOpen(true);
      setHydrated(true);
      const timer = window.setTimeout(() => setToastVisible(false), 6500);
      return () => window.clearTimeout(timer);
    }
    const saved = readStoredCart();
    if (saved.length > 0) setItems(saved);
    setHydrated(true);
  }, []);

  // ?panier=1 : rouvre le tiroir si le panier n'est pas vide.
  useEffect(() => {
    if (searchParams.get("panier") !== "1") return;
    if (readStoredCart().length === 0) return;
    setOpen(true);
  }, [searchParams]);

  useEffect(() => {
    if (!hydrated) return;
    if (items.length === 0) {
      const stored = readStoredCart();
      if (stored.length > 0) {
        setItems(stored);
        return;
      }
    }
    writeStoredCart(items);
  }, [items, hydrated]);

  const addLine = useCallback((product: ShopProduct, size: string, qty: number, selectedOption?: string) => {
    setItems((prev) => {
      const next = addCartLine(prev, product, size, qty, selectedOption);
      writeStoredCart(next);
      return next;
    });
    setOpen(true);
  }, []);

  const addPersonalizedLine = useCallback(
    (product: ShopProduct, size: string, qty: number, personalization: string) => {
      setItems((prev) => {
        const next = addPersonalizedCartLine(prev, product, size, qty, personalization);
        writeStoredCart(next);
        return next;
      });
      setOpen(true);
    },
    [],
  );

  const updateQuantity = useCallback((index: number, delta: number) => {
    setItems((prev) => updateCartLineQuantity(prev, index, delta));
  }, []);

  const removeLine = useCallback((index: number) => {
    setItems((prev) => removeCartLine(prev, index));
  }, []);

  const updateSize = useCallback((index: number, newSize: string) => {
    setItems((prev) => updateCartLineSize(prev, index, newSize));
  }, []);

  /**
   * Écriture explicite avant /checkout.
   * Si React n’a pas encore rejoué après addLine, le sessionStorage peut être en avance :
   * ne pas écraser avec un tableau vide.
   */
  const persist = useCallback(() => {
    const fromState = itemsRef.current;
    if (fromState.length > 0) {
      writeStoredCart(fromState);
      return;
    }
    writeStoredCart(readStoredCart());
  }, []);

  const dismissConfirmation = useCallback(() => {
    setConfirmation(null);
    setOpen(false);
  }, []);

  return {
    items,
    open,
    setOpen,
    count: cartItemCount(items),
    total: cartSubtotal(items),
    confirmation,
    toastVisible,
    addLine,
    addPersonalizedLine,
    updateQuantity,
    updateSize,
    removeLine,
    persist,
    dismissConfirmation,
  };
}
