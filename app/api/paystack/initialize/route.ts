import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "../../../../lib/paystack/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderId = String(body.orderId || "");
    const trackingToken = String(body.trackingToken || "");
    if (!orderId || !trackingToken) return NextResponse.json({ error: "Order details are missing." }, { status: 400 });
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not configured.");

    const db = createSupabaseAdminClient();
    const { data: order, error } = await db.from("orders")
      .select("id,order_number,tracking_token,customer_email,product_subtotal_ngn,payment_status")
      .eq("id", orderId).eq("tracking_token", trackingToken).maybeSingle();
    if (error) throw error;
    if (!order) return NextResponse.json({ error: "Order could not be validated." }, { status: 404 });
    if (order.payment_status === "verified") return NextResponse.json({ error: "This order has already been paid." }, { status: 409 });
    if (!order.customer_email) return NextResponse.json({ error: "A valid email address is required for Paystack checkout." }, { status: 400 });

    const amountKobo = Math.round(Number(order.product_subtotal_ngn) * 100);
    if (!Number.isSafeInteger(amountKobo) || amountKobo < 100) return NextResponse.json({ error: "The order amount is invalid." }, { status: 400 });
    const reference = "TFH-" + crypto.randomUUID();
    const origin = new URL(request.url).origin;
    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: order.customer_email, amount: amountKobo, currency: "NGN", reference,
        callback_url: origin + "/order-received?order=" + encodeURIComponent(order.order_number),
        metadata: { order_id: order.id, order_number: order.order_number }
      }),
      cache: "no-store"
    });
    const paystack = await paystackResponse.json();
    if (!paystackResponse.ok || !paystack.status || !paystack.data?.authorization_url) {
      throw new Error(paystack.message || "Paystack could not start the payment.");
    }
    const { error: recordError } = await db.from("payment_records").insert({
      order_id: order.id, provider: "paystack", provider_reference: reference,
      amount_ngn: Number(order.product_subtotal_ngn), currency: "NGN", status: "pending"
    });
    if (recordError) throw recordError;
    return NextResponse.json({ authorizationUrl: paystack.data.authorization_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to start payment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
