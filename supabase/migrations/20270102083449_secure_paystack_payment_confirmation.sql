-- Only the server-side service role may mark a Paystack payment verified.
CREATE OR REPLACE FUNCTION public.tfh_confirm_paystack_payment(
 p_reference text,p_transaction_id text,p_channel text,p_gateway_response text,p_paid_at timestamptz
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'public','pg_temp'
AS $function$
DECLARE v_payment public.payment_records%rowtype; v_old_status text;
BEGIN
 SELECT * INTO v_payment FROM public.payment_records
 WHERE provider='paystack' AND provider_reference=p_reference FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Payment reference was not found.'; END IF;
 IF v_payment.status='verified' THEN
  RETURN jsonb_build_object('verified',true,'order_id',v_payment.order_id,'already_verified',true);
 END IF;
 UPDATE public.payment_records SET status='verified',provider_transaction_id=p_transaction_id,
  channel=nullif(p_channel,''),gateway_response=nullif(p_gateway_response,''),
  paid_at=coalesce(p_paid_at,now()),verified_at=now(),updated_at=now()
 WHERE id=v_payment.id;
 SELECT status INTO v_old_status FROM public.orders WHERE id=v_payment.order_id FOR UPDATE;
 UPDATE public.orders SET payment_status='verified',amount_paid_ngn=product_subtotal_ngn,
  status=CASE WHEN status='pending_payment' THEN 'paid' ELSE status END,updated_at=now()
 WHERE id=v_payment.order_id AND payment_status<>'verified';
 IF FOUND AND v_old_status IS DISTINCT FROM 'paid' THEN
  INSERT INTO public.order_status_history(order_id,old_status,new_status,note,changed_by)
  VALUES(v_payment.order_id,v_old_status,'paid','Paystack payment verified',NULL);
 END IF;
 RETURN jsonb_build_object('verified',true,'order_id',v_payment.order_id,'already_verified',false);
END;
$function$;
REVOKE ALL ON FUNCTION public.tfh_confirm_paystack_payment(text,text,text,text,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.tfh_confirm_paystack_payment(text,text,text,text,timestamptz) TO service_role;
