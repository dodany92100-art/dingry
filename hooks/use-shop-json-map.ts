"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ShopJsonMapSaveStatus = "idle" | "saving" | "saved" | "error";

type UseShopJsonMapOptions<T extends Record<string, number>> = {
  shopPath: string;
  adminPath: string;
  defaultMap: T;
  normalize: (input: unknown) => T;
  adminPersist: boolean;
};

/** Charge une carte JSON publique, édition optionnelle via PATCH admin. */
export function useShopJsonMap<T extends Record<string, number>>({
  shopPath,
  adminPath,
  defaultMap,
  normalize,
  adminPersist,
}: UseShopJsonMapOptions<T>) {
  const [map, setMap] = useState<T>(defaultMap);
  const [saveStatus, setSaveStatus] = useState<ShopJsonMapSaveStatus>("idle");
  const [dirty, setDirty] = useState(false);
  const touchedRef = useRef(false);
  const mapRef = useRef<T>(defaultMap);

  useEffect(() => {
    let cancelled = false;
    void fetch(shopPath)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (cancelled || touchedRef.current) return;
        const next = normalize(data);
        mapRef.current = next;
        setMap(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [shopPath, normalize]);

  const persist = useCallback(
    (payload: T): Promise<boolean> => {
      if (!adminPersist) return Promise.resolve(false);
      setSaveStatus("saving");
      return fetch(adminPath, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((response) => {
          if (!response.ok) {
            setSaveStatus("error");
            return null;
          }
          return response.json() as Promise<T>;
        })
        .then((saved) => {
          if (!saved) return false;
          const next = normalize(saved);
          mapRef.current = next;
          setMap(next);
          setDirty(false);
          setSaveStatus("saved");
          return true;
        })
        .catch(() => {
          setSaveStatus("error");
          return false;
        });
    },
    [adminPath, adminPersist, normalize],
  );

  const updateKey = useCallback((key: keyof T & string, value: number) => {
    touchedRef.current = true;
    const next = { ...mapRef.current, [key]: value } as T;
    mapRef.current = next;
    setMap(next);
    setDirty(true);
    setSaveStatus("idle");
  }, []);

  const save = useCallback((): Promise<boolean> => {
    if (!adminPersist || saveStatus === "saving") return Promise.resolve(false);
    return persist(mapRef.current);
  }, [adminPersist, persist, saveStatus]);

  const reset = useCallback(() => {
    if (!adminPersist || saveStatus === "saving") return;
    const next = { ...defaultMap };
    touchedRef.current = true;
    mapRef.current = next;
    setMap(next);
    setDirty(false);
    persist(next);
  }, [adminPersist, defaultMap, persist, saveStatus]);

  return { map, updateKey, save, reset, saveStatus, dirty };
}