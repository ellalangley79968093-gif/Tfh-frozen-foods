import { NextResponse } from "next/server";
import { verifyAndConfirmPaystackReference } from "../../../../lib/paystack/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reference = String(body.reference || "").trim();
    if (!reference || reference.length > 100) return NextResponse.json({ error: "A valid payment reference is required." }, { status: 400 });
    const result = await verifyAndConfirmPaystackReference(reference);
    return NextResponse.json(result, { status: result.verified ? 200 : 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
