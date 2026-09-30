REVOKE EXECUTE ON FUNCTION public.is_master_admin_email(uuid) FROM authenticated, anon, public;
REVOKE EXECUTE ON FUNCTION public.enforce_master_admin_allowlist() FROM authenticated, anon, public;