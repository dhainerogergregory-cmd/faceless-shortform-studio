CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.order_plan AS ENUM ('starter', 'creator', 'pro');
CREATE TYPE public.order_status AS ENUM ('recue', 'paiement_a_verifier', 'payee', 'en_preparation', 'terminee');

-- ROLES
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Admin bootstrap: only the designated email, only once confirmed
CREATE OR REPLACE FUNCTION public.assign_admin_on_confirm()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'bijou62300@sfr.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.assign_admin_on_confirm() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_admin_insert AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_admin_on_confirm();
CREATE TRIGGER on_auth_user_admin_update AFTER UPDATE OF email_confirmed_at, email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_admin_on_confirm();

-- ORDERS
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE DEFAULT ('VA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  user_id uuid NOT NULL,
  customer_email text,
  plan public.order_plan NOT NULL,
  universe text NOT NULL,
  platform text NOT NULL,
  idea text NOT NULL,
  style text NOT NULL,
  notes text,
  status public.order_status NOT NULL DEFAULT 'recue',
  client_transfer_declared_at timestamptz,
  payment_verified_at timestamptz,
  delivery_url text,
  delivery_file_path text,
  admin_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT idea_len CHECK (char_length(idea) BETWEEN 10 AND 3000),
  CONSTRAINT notes_len CHECK (notes IS NULL OR char_length(notes) <= 2000)
);
CREATE INDEX orders_user_created_idx ON public.orders (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners and admins read orders" ON public.orders FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners create received orders" ON public.orders FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid()) AND status = 'recue'
    AND payment_verified_at IS NULL AND delivery_url IS NULL AND delivery_file_path IS NULL
    AND client_transfer_declared_at IS NULL AND admin_message IS NULL
  );
CREATE POLICY "Admins update orders" ON public.orders FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.orders_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  IF TG_OP = 'UPDATE' THEN
    NEW.user_id := OLD.user_id;
    NEW.reference := OLD.reference;
    NEW.created_at := OLD.created_at;
    IF NEW.status IN ('payee','en_preparation','terminee') AND NEW.payment_verified_at IS NULL THEN
      RAISE EXCEPTION 'Le virement doit être vérifié avant de passer à ce statut';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER orders_guard BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.orders_guard();

-- Client declares transfer sent (only own order, only from 'recue')
CREATE OR REPLACE FUNCTION public.declare_transfer_sent(_order_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.orders
     SET status = 'paiement_a_verifier', client_transfer_declared_at = now()
   WHERE id = _order_id AND user_id = auth.uid() AND status = 'recue';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Commande introuvable ou déjà traitée';
  END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.declare_transfer_sent(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.declare_transfer_sent(uuid) TO authenticated;

-- ORDER FILES
CREATE TABLE public.order_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  storage_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_files_order_idx ON public.order_files (order_id);
CREATE INDEX order_files_user_idx ON public.order_files (user_id);
GRANT SELECT, INSERT ON public.order_files TO authenticated;
GRANT ALL ON public.order_files TO service_role;
ALTER TABLE public.order_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners and admins read files" ON public.order_files FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners attach files to own orders" ON public.order_files FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND storage_path LIKE ((select auth.uid())::text || '/' || order_id::text || '/%')
    AND order_id IN (SELECT id FROM public.orders WHERE user_id = (select auth.uid()))
  );

-- PAYMENT SETTINGS (single row)
CREATE TABLE public.payment_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  beneficiary text,
  iban text,
  bic text,
  bank_name text,
  instructions text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.payment_settings TO authenticated;
GRANT ALL ON public.payment_settings TO service_role;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read payment settings" ON public.payment_settings FOR SELECT TO authenticated
  USING (true);
CREATE POLICY "Admins insert payment settings" ON public.payment_settings FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update payment settings" ON public.payment_settings FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

-- STORAGE POLICIES
CREATE POLICY "Uploads: owner insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'order-uploads' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Uploads: owner or admin read" ON storage.objects FOR SELECT TO authenticated
  USING (
    (bucket_id = 'order-uploads' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select public.has_role((select auth.uid()), 'admin'))))
    OR
    (bucket_id = 'order-deliveries' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select public.has_role((select auth.uid()), 'admin'))))
  );
CREATE POLICY "Deliveries: admin insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'order-deliveries' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Deliveries: admin update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'order-deliveries' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Deliveries: admin delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'order-deliveries' AND (select public.has_role((select auth.uid()), 'admin')));