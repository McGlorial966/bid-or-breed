# Master Admin Lockdown (Least Privilege + RBAC)

## What I found
- Nobody is an admin today. mcgthegreat@gmail.com is a "bidder" and mcglorial33@gmail.com is a "breeder"; neither has a role.
- The app decides who sees admin screens from the "account type" on the profile, which is a weaker check than a proper roles list.
- **Security hole:** any signed-in user can currently change their own account type to "admin". One older update rule has no restriction, and it cancels out the stricter rule. New sign-ups can also choose any account type.

## What will change
1. **Only two master admins.** Both emails get the admin role. A database rule blocks the admin role from being given to any other account, even by another admin.
2. **Close the loophole.** Remove the unrestricted profile-update rule. Users can still edit their own profile, but they can never change their account type or give themselves higher access. New sign-ups can only choose normal account types (buyer/bidder/breeder).
3. **Roles are the only source of truth.** Admin screens, admin menu links and admin data rules check the roles list, not the profile's account type. Anyone else who opens admin pages is sent away.
4. **Least privilege for everyone else.** Each user keeps only the roles their account needs (bidder, breeder or general user). Only master admins can manage roles, and every role change is written to the audit log.
5. **Keep the profile label in sync.** The two admins' profile account type is set to "admin" so existing screens still show it correctly.

## Technical details
- Migration:
  - `DROP POLICY "Users can update own profile" ON profiles`. Keep the restricted policy, but change it to use `has_role(auth.uid(),'admin')`.
  - Replace the profiles INSERT policy with `WITH CHECK (auth.uid()=id AND coalesce(account_type,'general_user') <> 'admin')`.
  - `BEFORE INSERT/UPDATE` trigger on `user_roles`: when `role='admin'`, raise an error unless the target user's `auth.users.email` is in the allowlist of two emails. It also logs to `security_audit_log`.
  - `is_legitimate_admin()` requires the admin role plus the allowlisted email (defence in depth).
  - Replace "Admins can manage all roles" with separate select/insert/update/delete policies, all gated by `has_role(...,'admin')`.
- Data (run_sql): insert the `admin` role for both users, delete any other `admin`/`moderator` rows, set `profiles.account_type='admin'` for both, and backfill non-admin users' base role from their account_type.
- Frontend: new `useIsAdmin` hook (queries `user_roles` / `has_role` RPC). Replace `profile?.account_type === 'admin'` in `Navbar`, `MobileNavbar`, `AdminDashboard`, `AdminApprovalRequests`, `AdminLogin`, `useSessionTimeout`. Add an `AdminRoute` guard around admin routes.
- Save the allowlist rule to project memory, and the RBAC decision to AGENTS.md.
