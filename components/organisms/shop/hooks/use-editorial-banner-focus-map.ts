"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import {
  clampEditorialBannerFocus,
  DEFAULT_EDITORIAL_BANNER_FOCUS,
  type EditorialBannerFocus,
} from "@/lib/editorial-banner-focus";

export type EditorialBannerFocusMap = Record<EditorialBannerId, EditorialBannerFocus>;

/** Un seul GET shop pour les trois bandeaux (évite 3 fetchs identiques). */
export function useEditorialBannerFocusMap() {
  const [focusMap, setFocusMap] = useState<EditorialBannerFocusMap>(() => ({
    ...DEFAULT_EDITORIAL_BANNER_FOCUS,
  }));
  const touchedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/editorial-banner-focus")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Partial<Record<string, EditorialBannerFocus>> | null) => {
        if (cancelled || touchedRef.current || !data) return;
        setFocusMap((prev) => {
          const next = { ...prev };
          for (const id of Object.keys(DEFAULT_EDITORIAL_BANNER_FOCUS) as EditorialBannerId[]) {
            const saved = data[id];
            if (saved && typeof saved.x === "number" && typeof saved.y === "number") {
              next[id] = {
                x: clampEditorialBannerFocus(saved.x),
                y: clampEditorialBannerFocus(saved.y),
              };
            }
          }
          return next;
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const setFocusForBanner = useCallback((id: EditorialBannerId, focus: EditorialBannerFocus) => {
    touchedRef.current = true;
    setFocusMap((prev) => ({ ...prev, [id]: focus }));
  }, []);

  return { focusMap, setFocusForBanner };
}