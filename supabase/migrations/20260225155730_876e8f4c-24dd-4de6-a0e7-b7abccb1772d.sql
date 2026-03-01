
-- Fix profiles insert to only allow authenticated or service role
DROP POLICY "Service role can insert profiles" ON public.profiles;
CREATE POLICY "Authenticated can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Fix user_roles insert to only allow admins
DROP POLICY "Service role can insert roles" ON public.user_roles;
CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
