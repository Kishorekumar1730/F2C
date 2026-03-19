-- RPC to securely place a consumer order and decrement product stock atomically
CREATE OR REPLACE FUNCTION public.place_consumer_order(
  p_consumer_id uuid,
  p_product_id uuid,
  p_farmer_id uuid,
  p_quantity integer,
  p_total_price numeric
)
RETURNS uuid AS $$
DECLARE
  v_available_qty integer;
  v_order_id uuid;
BEGIN
  -- Check product availability
  SELECT quantity INTO v_available_qty
  FROM public.products
  WHERE id = p_product_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF v_available_qty < p_quantity THEN
    RAISE EXCEPTION 'Not enough quantity available';
  END IF;

  -- 1. Insert the order
  INSERT INTO public.orders (consumer_id, product_id, farmer_id, quantity, total_price, status)
  VALUES (p_consumer_id, p_product_id, p_farmer_id, p_quantity, p_total_price, 'pending')
  RETURNING id INTO v_order_id;

  -- 2. Decrement the product quantity
  UPDATE public.products
  SET quantity = quantity - p_quantity
  WHERE id = p_product_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC to securely cancel a consumer order and restore product stock atomically
CREATE OR REPLACE FUNCTION public.cancel_consumer_order(p_order_id uuid)
RETURNS boolean AS $$
DECLARE
  v_order_status text;
  v_order_consumer_id uuid;
  v_product_id uuid;
  v_quantity integer;
BEGIN
  SELECT status, consumer_id, product_id, quantity
  INTO v_order_status, v_order_consumer_id, v_product_id, v_quantity
  FROM public.orders
  WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order_status != 'pending' THEN
    RAISE EXCEPTION 'Only pending orders can be cancelled';
  END IF;

  IF v_order_consumer_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- 1. Update order status
  UPDATE public.orders
  SET status = 'cancelled'
  WHERE id = p_order_id;

  -- 2. Restore product quantity
  UPDATE public.products
  SET quantity = quantity + v_quantity
  WHERE id = v_product_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
