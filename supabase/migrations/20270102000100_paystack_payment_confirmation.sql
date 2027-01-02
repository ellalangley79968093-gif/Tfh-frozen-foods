-- Paystack checkout support.
-- Adds the tracking capability to the public checkout RPC response and a
-- service-role-only confirmation function for verified Paystack transactions.

CREATE OR REPLACE FUNCTION public.tfh_place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_delivery_address text,
  p_delivery_area text,
  p_delivery_instructions text,
  p_customer_note text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_tracking_token text;
  v_subtotal numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_line numeric(12,2);
BEGIN
  IF coalesce(length(trim(p_customer_name)),0)<2 THEN RAISE EXCEPTION 'Enter your full name.'; END IF;
  IF coalesce(length(trim(p_customer_phone)),0)<7 THEN RAISE EXCEPTION 'Enter a valid phone number.'; END IF;
  IF coalesce(length(trim(p_delivery_address)),0)<8 THEN RAISE EXCEPTION 'Enter your delivery address.'; END IF;
  IF coalesce(length(trim(p_customer_email)),0)<5 OR position('@' in p_customer_email)=0 THEN RAISE EXCEPTION 'Enter a valid email address for payment.'; END IF;
  IF jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items)<1 OR jsonb_array_length(p_items)>50 THEN RAISE EXCEPTION 'Your cart is empty or contains too many items.'; END IF;

  INSERT INTO public.customers(full_name,phone,email,delivery_address,delivery_area,notes)
  VALUES(trim(p_customer_name),trim(p_customer_phone),nullif(trim(coalesce(p_customer_email,'')),''),trim(p_delivery_address),nullif(trim(coalesce(p_delivery_area,'')),''),nullif(trim(coalesce(p_delivery_instructions,'')),'' ))
  RETURNING id INTO v_customer_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::integer;
    IF v_qty<1 OR v_qty>100 THEN RAISE EXCEPTION 'Invalid item quantity.'; END IF;
    SELECT * INTO v_product FROM public.products
    WHERE id=(v_item->>'product_id')::uuid AND is_available=true
    FOR SHARE;
    IF NOT FOUND THEN RAISE EXCEPTION 'A product in your cart is no longer available. Please refresh your cart.'; END IF;
    v_line := v_product.price_ngn*v_qty;
    v_subtotal := v_subtotal+v_line;
  END LOOP;

  INSERT INTO public.orders(customer_id,customer_name,customer_phone,customer_email,delivery_address,delivery_area,delivery_instructions,customer_note,product_subtotal_ngn,delivery_fee_ngn,total_order_value_ngn,amount_paid_ngn,status,payment_status)
  VALUES(v_customer_id,trim(p_customer_name),trim(p_customer_phone),nullif(trim(coalesce(p_customer_email,'')),''),trim(p_delivery_address),nullif(trim(coalesce(p_delivery_area,'')),''),nullif(trim(coalesce(p_delivery_instructions,'')),''),nullif(trim(coalesce(p_customer_note,'')),''),v_subtotal,0,v_subtotal,0,'pending_payment','pending')
  RETURNING id,order_number,tracking_token INTO v_order_id,v_order_number,v_tracking_token;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::integer;
    SELECT * INTO v_product FROM public.products WHERE id=(v_item->>'product_id')::uuid AND is_available=true;
    v_line := v_product.price_ngn*v_qty;
    INSERT INTO public.order_items(order_id,product_id,product_name,product_image_url,quantity,unit_price_ngn,line_total_ngn)
    VALUES(v_order_id,v_product.id,v_product.name,v_product.image_url,v_qty,v_product.price_ngn,v_line);
  END LOOP;

  RETURN jsonb_build_object('order_id',v_order_id,'order_number',v_order_number,'tracking_token',v_tracking_token,'subtotal_ngn',v_subtotal);
END;
$function$;

CREATE OR REPLACE FUNCTION public.tfh_confirm_paystack_payment(
  p_reference text,
  p_transaction_id text,
  p_channel text,
  p_gateway_response text,
  p_paid_at timestamptz
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_payment public.payment_records%rowtype;
  v_old_status text;
BEGIN
  SELECT * INTO v_payment
  FROM public.payment_records
  WHERE provider='paystack' AND provider_reference=p_reference
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment reference was not found.'; END IF;
  IF v_payment.status='verified' THEN
    RETURN jsonb_build_object('verified',true,'order_id',v_payment.order_id,'already_verified',true);
  END IF;

  UPDATE public.payment_records
  SET status='verified',provider_transaction_id=p_transaction_id,
      channel=nullif(p_channel,''),gateway_response=nullif(p_gateway_response,''),
      paid_at=coalesce(p_paid_at,now()),verified_at=now(),updated_at=now()
  WHERE id=v_payment.id;

  SELECT status INTO v_old_status FROM public.orders WHERE id=v_payment.order_id FOR UPDATE;
  UPDATE public.orders
  SET payment_status='verified',amount_paid_ngn=product_subtotal_ngn,
      status=CASE WHEN status='pending_payment' THEN 'paid' ELSE status END,updated_at=now()
  WHERE id=v_payment.order_id AND payment_status <> 'verified';

  IF FOUND AND v_old_status IS DISTINCT FROM 'paid' THEN
    INSERT INTO public.order_status_history(order_id,old_status,new_status,note,changed_by)
    VALUES(v_payment.order_id,v_old_status,'paid','Paystack payment verified',NULL);
  END IF;
  RETURN jsonb_build_object('verified',true,'order_id',v_payment.order_id,'already_verified',false);
END;
$function$;

REVOKE ALL ON FUNCTION public.tfh_confirm_paystack_payment(text,text,text,text,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tfh_confirm_paystack_payment(text,text,text,text,timestamptz) TO service_role;
