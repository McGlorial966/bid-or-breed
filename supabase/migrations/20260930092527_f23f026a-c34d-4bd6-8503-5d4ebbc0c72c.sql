DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile (restricted)" ON public.profiles;
CREATE POLICY "Users can update their own profile (restricted)" ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id AND (public.has_role(auth.uid(),'admin') OR account_type IS NOT DISTINCT FROM (SELECT p.account_type FROM public.profiles p WHERE p.id = auth.uid())));

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id AND coalesce(account_type,'general_user') NOT IN ('admin','moderator'));

CREATE OR REPLACE FUNCTION public.is_master_admin_email(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id AND lower(email) IN ('mcgthegreat@gmail.com','mcglorial33@gmail.com'))
$$;
REVOKE EXECUTE ON FUNCTION public.is_master_admin_email(uuid) FROM anon, public;

CREATE OR REPLACE FUNCTION public.is_legitimate_admin(user_id uuid)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM user_roles WHERE user_roles.user_id = is_legitimate_admin.user_id AND role = 'admin')
     AND public.is_master_admin_email(is_legitimate_admin.user_id);
END; $$;

CREATE OR REPLACE FUNCTION public.enforce_master_admin_allowlist()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP IN ('INSERT','UPDATE') AND NEW.role IN ('admin','moderator') AND NOT public.is_master_admin_email(NEW.user_id) THEN
    INSERT INTO security_audit_log(event_type,user_id,target_user_id,details,severity)
    VALUES ('blocked_admin_grant', auth.uid(), NEW.user_id, jsonb_build_object('role',NEW.role), 'critical');
    RAISE EXCEPTION 'Privileged roles are restricted to master admin accounts';
  END IF;
  INSERT INTO security_audit_log(event_type,user_id,target_user_id,details,severity)
  VALUES ('role_'||lower(TG_OP), auth.uid(), COALESCE(NEW.user_id, OLD.user_id),
          jsonb_build_object('role', COALESCE(NEW.role, OLD.role)), 'high');
  RETURN COALESCE(NEW, OLD);
END; $$;
DROP TRIGGER IF EXISTS trg_enforce_master_admin ON public.user_roles;
CREATE TRIGGER trg_enforce_master_admin BEFORE INSERT OR UPDATE OR DELETE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.enforce_master_admin_allowlist();

DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.is_legitimate_admin(auth.uid()));
CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.is_legitimate_admin(auth.uid()));
CREATE POLICY "Admins can update roles" ON public.user_roles FOR UPDATE TO authenticated USING (public.is_legitimate_admin(auth.uid())) WITH CHECK (public.is_legitimate_admin(auth.uid()));
CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (public.is_legitimate_admin(auth.uid()));