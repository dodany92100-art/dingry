import { sanitizeAuthCallbackNext } from "@/lib/auth/auth-callback-next";
import {
  buildRelativeUrl,
  consumeAuthCallbackNext,
  normalizeAltoPublicUrl,
} from "@/lib/alto-last-public-url";
import { OAUTH_URL_QUERY_KEYS, hasSupabaseOAuthQuery } from "@/lib/auth/scrub-public-oauth-query";

function oauthCallbackFallbackPath(pathname: string, searchParams: URLSearchParams): string {
  const query = new URLSearchParams(searchParams);
  for (const key of OAUTH_URL_QUERY_KEYS) query.delete(key);
  const rest = query.toString();
  const cleanSearch = rest ? `?${rest}` : "";
  return buildRelativeUrl(pathname.startsWith("/") ? pathname : `/${pathname}`, cleanSearch);
}

/** Relais PKCE côté Edge — cookie `dingry_oauth_next` si Supabase renvoie sur `/` (Site URL). */
export function oauthCodeHandoffPathServer(
  pathname: string,
  searchParams: URLSearchParams,
  oauthNextCookie?: string | null,
): string | null {
  const code = searchParams.get("code")?.trim() ?? "";
  if (!code) return null;
  if (pathname === "/auth/callback" || pathname.startsWith("/auth/callback/")) return null;

  const callback = new URL("/auth/callback", "https://handoff.invalid");
  for (const key of OAUTH_URL_QUERY_KEYS) {
    const value = searchParams.get(key);
    if (value) callback.searchParams.set(key, value);
  }
  if (!callback.searchParams.has("next")) {
    if (oauthNextCookie?.trim()) {
      callback.searchParams.set("next", sanitizeAuthCallbackNext(oauthNextCookie));
    } else {
      const fallback = oauthCallbackFallbackPath(pathname, searchParams);
      callback.searchParams.set("next", normalizeAltoPublicUrl(fallback));
    }
  }
  return `${callback.pathname}${callback.search}`;
}

/** Chemin interne `/auth/callback?…` quand Supabase dépose `code` sur `/` ou la teaser. */
export function oauthCodeHandoffPath(pathname: string, searchParams: URLSearchParams): string | null {
  const base = oauthCodeHandoffPathServer(pathname, searchParams);
  if (!base) return null;
  if (searchParams.has("next")) return base;
  const callback = new URL(base, "https://handoff.invalid");
  const fallback = oauthCallbackFallbackPath(pathname, searchParams);
  callback.searchParams.set("next", consumeAuthCallbackNext(fallback));
  return `${callback.pathname}${callback.search}`;
}

export function hasOAuthCodeInQuery(searchParams: URLSearchParams): boolean {
  return Boolean(searchParams.get("code")?.trim());
}

export function hasOAuthReturnQuery(searchParams: URLSearchParams): boolean {
  return hasSupabaseOAuthQuery(searchParams);
}