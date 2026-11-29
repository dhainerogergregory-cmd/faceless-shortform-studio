DROP POLICY "Signed-in users read payment settings" ON public.payment_settings;
CREATE POLICY "Clients read configured settings and admins read all"
  ON public.payment_settings
  FOR SELECT
  TO authenticated
  USING (
    (select public.has_role((select auth.uid()), 'admin'))
    OR (
      coalesce(trim(beneficiary), '') <> ''
      AND coalesce(trim(iban), '') <> ''
    )
  );