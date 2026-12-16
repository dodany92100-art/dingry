import { crmHostFromEnv, isCrmHost, isDevHost, normalizeHostname } from "@/lib/host-routing";

export type ShopPublicAssetUrlOptions = {
  /** Host courant (ex. `window.location.hostname`). Sans host : chemin relatif si possible. */
  host?: string;
};

function shopVitrineOrigin(): string | null {
  const raw = (
    process.env.NEXT_PUBLIC_DINGRY_SHOP_PREVIEW_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    ""
  ).trim();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

function sameOriginPublicPath(absoluteUrl: string): string | null {
  const shopOrigin = shopVitrineOrigin();
  if (!shopOrigin) return null;
  try {
    const url = new URL(absoluteUrl);
    if (url.origin !== shopOrigin) return null;
    const path = url.pathname;
    if (!path.startsWith("/") || path.startsWith("//")) return null;
    return path;
  } catch {
    return null;
  }
}

function shouldUseRelativePublicAsset(host: string): boolean {
  const normalized = normalizeHostname(host);
  if (!normalized) return true;
  if (isDevHost(normalized)) return true;
  if (!crmHostFromEnv()) return true;
  return !isCrmHost(normalized);
}

/**
 * Chemins `/…` servis depuis `public/` sur la vitrine (www).
 * Sur crm.* ils peuvent être derrière Cloudflare Access → URL absolue boutique.
 */
export function shopPublicAssetUrl(
  urlOrPath: string,
  options: ShopPublicAssetUrlOptions = {},
): string {
  const trimmed = urlOrPath.trim();
  if (!trimmed) return trimmed;

  const host =
    options.host ??
    (typeof window !== "undefined" ? window.location.hostname : "");

  if (host && shouldUseRelativePublicAsset(host)) {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const localPath = sameOriginPublicPath(trimmed);
      if (localPath) return localPath;
    }
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  }

  if (!host) {
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;

  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return trimmed;

  const base = shopVitrineOrigin();
  if (base) return `${base}${trimmed}`;
  return trimmed;
}