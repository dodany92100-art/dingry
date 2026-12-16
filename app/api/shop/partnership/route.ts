import { NextResponse } from "next/server";
import { clientIp } from "@/lib/request-ip";
import {
  limitShopPartnership,
  parseShopPartnershipBody,
  sendShopPartnershipEmails,
  shopPartnershipIsHoneypot,
} from "@/lib/shop-partnership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = parseShopPartnershipBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  if (shopPartnershipIsHoneypot(parsed.data)) {
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  const limited = await limitShopPartnership(clientIp(request));
  if (!limited.ok) {
    const headers =
      limited.status === 429 && limited.retryAfter ? { "Retry-After": String(limited.retryAfter) } : undefined;
    return NextResponse.json({ error: limited.error }, { status: limited.status, headers });
  }

  const sent = await sendShopPartnershipEmails(parsed.data);
  if (!sent) {
    return NextResponse.json({ error: "Envoi temporairement indisponible." }, { status: 503 });
  }

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}