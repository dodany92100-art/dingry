/** Origin pour `redirectTo` OAuth — même host que la vitrine (panier en storage navigateur). */
export function getAuthCallbackOrigin(): string {
  if (typeof window === "undefined") return "";
  if (window.location.origin) {
    return window.location.origin;
  }
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  if (raw) {
    try {
      const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      return new URL(withScheme).origin;
    } catch {
      /* fallback */
    }
  }
  return "";
}
