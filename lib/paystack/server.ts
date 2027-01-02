import { createClient } from "@supabase/supabase-js";

export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error("Supabase server credentials are missing. Add SUPABASE_SERVICE_ROLE_KEY in Vercel.");
  return createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function verifyAndConfirmPaystackReference(reference: string) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  const db = createSupabaseAdminClient();
  const { data: payment, error: lookupError } = await db.from("payment_records")
    .select("id,order_id,amount_ngn,status,provider")
    .eq("provider", "paystack").eq("provider_reference", reference).maybeSingle();
  if (lookupError) throw lookupError;
  if (!payment) throw new Error("This payment reference is not linked to a TFH order.");

  const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + secret }, cache: "no-store"
  });
  const result = await response.json();
  if (!response.ok || !result.status || !result.data) throw new Error(result.message || "Paystack could not verify this payment.");
  const transaction = result.data;
  if (transaction.status !== "success") return { verified: false, status: String(transaction.status || "pending") };

  const expectedAmount = Math.round(Number(payment.amount_ngn) * 100);
  if (transaction.currency !== "NGN" || Number(transaction.amount) !== expectedAmount) {
    throw new Error("The verified payment amount or currency does not match this TFH order.");
  }
  const { data: confirmation, error: confirmError } = await db.rpc("tfh_confirm_paystack_payment", {
    p_reference: reference,
    p_transaction_id: String(transaction.id),
    p_channel: String(transaction.channel || ""),
    p_gateway_response: String(transaction.gateway_response || ""),
    p_paid_at: transaction.paid_at || null
  });
  if (confirmError) throw confirmError;
  return { verified: true, status: "success", order_id: payment.order_id, already_verified: Boolean(confirmation?.already_verified) };
}
