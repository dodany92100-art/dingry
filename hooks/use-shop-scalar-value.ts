"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ShopJsonMapSaveStatus } from "@/hooks/use-shop-json-map";

type UseShopScalarValueOptions = {
  shopPath: string;
  adminPath: string;
  defaultValue: number;
  adminPersist: boolean;
  /** Extrait la valeur depuis le JSON shop (ou corps admin). */
  parse: (data: unknown) => number;
  /** Corps PATCH admin. */
  serialize: (value: number) => unknown;
};

/** Charge un scalaire JSON (shop GET), édition optionnelle via PATCH admin. */
export function useShopScalarValue({
  shopPath,
  adminPath,
  defaultValue,
  adminPersist,
  parse,
  serialize,
}: UseShopScalarValueOptions) {
  const [value, setValue] = useState(defaultValue);
  const [saveStatus, setSaveStatus] = useState<ShopJsonMapSaveStatus>("idle");
  const [dirty, setDirty] = useState(false);
  const touchedRef = useRef(false);
  const valueRef = useRef(defaultValue);

  useEffect(() => {
    let cancelled = false;
    void fetch(shopPath)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (cancelled || touchedRef.current) return;
        const next = parse(data);
        valueRef.current = next;
        setValue(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [shopPath, parse]);

  const persist = useCallback(
    (payload: number) => {
      if (!adminPersist) return;
      setSaveStatus("saving");
      void fetch(adminPath, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(serialize(payload)),
      })
        .then((response) => {
          if (!response.ok) {
            setSaveStatus("error");
            return;
          }
          return response.json() as Promise<unknown>;
        })
        .then((saved) => {
          if (saved === undefined) return;
          const next = parse(saved);
          valueRef.current = next;
          setValue(next);
          setDirty(false);
          setSaveStatus("saved");
        })
        .catch(() => setSaveStatus("error"));
    },
    [adminPath, adminPersist, parse, serialize],
  );

  const update = useCallback((next: number) => {
    touchedRef.current = true;
    valueRef.current = next;
    setValue(next);
    setDirty(true);
    setSaveStatus("idle");
  }, []);

  const save = useCallback(() => {
    if (!adminPersist || saveStatus === "saving") return;
    persist(valueRef.current);
  }, [adminPersist, persist, saveStatus]);

  const reset = useCallback(() => {
    if (!adminPersist || saveStatus === "saving") return;
    touchedRef.current = true;
    valueRef.current = defaultValue;
    setValue(defaultValue);
    setDirty(false);
    persist(defaultValue);
  }, [adminPersist, defaultValue, persist, saveStatus]);

  return { value, update, save, reset, saveStatus, dirty };
}