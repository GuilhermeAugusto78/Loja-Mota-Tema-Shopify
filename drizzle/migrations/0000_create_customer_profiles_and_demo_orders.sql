CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clientes leem proprio perfil" ON public.profiles
FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Clientes criam proprio perfil" ON public.profiles
FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Clientes editam proprio perfil" ON public.profiles
FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);

CREATE TABLE public.demo_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'preparando',
  total numeric(10,2) NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_demo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.demo_orders TO authenticated;
GRANT ALL ON public.demo_orders TO service_role;

ALTER TABLE public.demo_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX demo_orders_user_created_idx ON public.demo_orders (user_id, created_at desc);

CREATE POLICY "Clientes leem proprios pedidos demo" ON public.demo_orders
FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Clientes criam proprios pedidos demo" ON public.demo_orders
FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id AND is_demo = true);

CREATE OR REPLACE FUNCTION public.handle_new_customer_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), 'Cliente Mota'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_customer_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_customer_profile();