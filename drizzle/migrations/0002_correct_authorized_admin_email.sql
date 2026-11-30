CREATE OR REPLACE FUNCTION public.assign_admin_on_confirm()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'bijou62300@sfr.fr' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.assign_admin_on_confirm() FROM public, anon, authenticated;

DELETE FROM public.user_roles AS roles
USING auth.users AS users
WHERE roles.user_id = users.id
  AND roles.role = 'admin'
  AND lower(users.email) <> 'bijou62300@sfr.fr';

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'
FROM auth.users
WHERE email_confirmed_at IS NOT NULL
  AND lower(email) = 'bijou62300@sfr.fr'
ON CONFLICT (user_id, role) DO NOTHING;