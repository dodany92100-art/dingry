"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { oauthCodeHandoffPath } from "@/lib/auth/oauth-public-return-handoff";

function OAuthPublicReturnRedirectInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!searchParams || pathname === "/auth/callback") return;
    const handoff = oauthCodeHandoffPath(pathname ?? "/", searchParams);
    if (handoff) router.replace(handoff);
  }, [pathname, router, searchParams]);

  return null;
}

/** Relais PKCE si Supabase renvoie `?code=` sur `/` (Site URL) au lieu de `/auth/callback`. */
export function OAuthPublicReturnRedirect() {
  return (
    <Suspense fallback={null}>
      <OAuthPublicReturnRedirectInner />
    </Suspense>
  );
}