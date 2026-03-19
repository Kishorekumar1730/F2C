-- A secure Database Function (RPC) allowing consumers to safely cancel their own pending orders and atomically restore product stock

CREATE OR REPLACE FUNCTION public.cancel_consumer_order(target_order_id uuid)
RETURNS boolean AS $$
DECLARE
  v_order_status text;
  v_order_consumer_id uuid;
  v_product_id uuid;
  v_quantity integer;
BEGIN
  -- 1. Get the current details of the order securely
  SELECT status, consumer_id, product_id, quantity
  INTO v_order_status, v_order_consumer_id, v_product_id, v_quantity
  FROM public.orders
  WHERE id = target_order_id;

  -- 2. Validate that the order exists, belongs to the current user, and is still pending
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order_consumer_id != auth.uid() THEN
    RAISE EXCEPTION 'You do not have permission to cancel this order.';
  END IF;

  IF v_order_status != 'pending' THEN
    RAISE EXCEPTION 'Only pending orders can be cancelled.';
  END IF;

  -- 3. Atomic Database Transactions: Update both tables safely bypassing frontend RLS blocks
  
  -- Update order status to cancelled
  UPDATE public.orders
  SET status = 'cancelled'
  WHERE id = target_order_id;

  -- Restore the product quantity
  UPDATE public.products
  SET quantity = quantity + v_quantity
  WHERE id = v_product_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
