/**
 * Hôtes images autorisés (CSP + remotePatterns). Env : DINGRY_IMG_HOSTS (virgules, sans schéma) — Preview + Production.
 * R2 public : *.r2.dev ou domaine custom — pas r2.cloudflarestorage.com (API S3, pas navigateur).
 */

const DEFAULT_IMG_SRC = [
  "https://res.cloudinary.com",
  "https://*.public.blob.vercel-storage.com",
  "https://*.supabase.co",
  "https://*.r2.dev",
  "https://images.unsplash.com",
  "https://i.scdn.co",
];

/** Vitrine (www) — aperçus CRM qui chargent les assets `public/` en absolu. */
function shopVitrineImgOrigins() {
  const origins = new Set();
  for (const key of [
    "NEXT_PUBLIC_SITE_URL",
    "NEXT_PUBLIC_DINGRY_SHOP_PREVIEW_URL",
    "DINGRY_SHOP_PREVIEW_URL",
  ]) {
    const raw = (process.env[key] ?? "").trim();
    if (!raw) continue;
    try {
      origins.add(new URL(raw).origin);
    } catch {
      /* ignore */
    }
  }
  for (const part of (process.env.DINGRY_SHOP_HOSTS ?? "").split(/[,\s]+/)) {
    const host = part.trim().toLowerCase();
    if (host) origins.add(`https://${host}`);
  }
  return [...origins];
}

function parseExtraHosts() {
  const raw = (process.env.DINGRY_IMG_HOSTS ?? process.env.NEXT_PUBLIC_MEDIA_CDN_HOST ?? "").trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith("http://") || part.startsWith("https://")) {
        try {
          return new URL(part).hostname;
        } catch {
          return part;
        }
      }
      return part.replace(/^\/+|\/+$/g, "");
    })
    .filter(Boolean);
}

export function buildImgSrcCspList() {
  const extra = parseExtraHosts().map((host) => `https://${host}`);
  return [...DEFAULT_IMG_SRC, ...extra, ...shopVitrineImgOrigins()];
}

export function buildImageRemotePatterns() {
  const patterns = [
    { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    { protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/**" },
    { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    { protocol: "https", hostname: "*.r2.dev", pathname: "/**" },
    { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    { protocol: "https", hostname: "i.scdn.co", pathname: "/image/**" },
  ];
  for (const host of parseExtraHosts()) {
    patterns.push({ protocol: "https", hostname: host, pathname: "/**" });
  }
  return patterns;
}
