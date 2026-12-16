import { NextResponse } from "next/server";
import { clientIp } from "@/lib/request-ip";
import {
  limitShopContact,
  parseShopContactBody,
  sendShopContactEmails,
  shopContactIsHoneypot,
} from "@/lib/shop-contact";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = parseShopContactBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  if (shopContactIsHoneypot(parsed.data)) {
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  const limited = await limitShopContact(clientIp(request));
  if (!limited.ok) {
    const headers =
      limited.status === 429 && limited.retryAfter ? { "Retry-After": String(limited.retryAfter) } : undefined;
    return NextResponse.json({ error: limited.error }, { status: limited.status, headers });
  }

  const sent = await sendShopContactEmails(parsed.data);
  if (!sent) {
    return NextResponse.json({ error: "Envoi temporairement indisponible." }, { status: 503 });
  }

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}