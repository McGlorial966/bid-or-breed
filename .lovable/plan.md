## Goal

Give buyers real actions on animal cards, give breeders full CRUD on listings and their business profile, and make the Find Breeders section reflect the business profile that breeders manage.

---

## 1. Animals tab — card + details fixes

**Problem:** `EnhancedAnimalCard.handleViewDetails` both navigates to `/animals/:id` AND opens a local `AnimalDetailsModal`. That modal is a stub — its "Contact Breeder" / "Send Inquiry" buttons have no handlers, and it only shows a truncated subset of the animal's data. So users hit the modal first and never get to the real details page (`src/pages/AnimalDetails.tsx`), which already has vaccination/health/registration/description, Schedule Visit, Send Inquiry, and Call Breeder wired up.

**Fix:**
- `src/components/EnhancedAnimalCard.tsx`: remove the local `AnimalDetailsModal` mount and the `showDetailsModal` state. "View Details" simply calls `onViewDetails(animal.id)` → navigation to `/animals/:id`.
- `src/components/AnimalCard.tsx` (legacy card still used in a couple of places): replace the internal `AnimalDetails` dialog with `navigate(\`/animals/\${id}\`)` so every entry point lands on the full page.
- Delete the now-unused stub components `src/components/AnimalDetailsModal.tsx` and `src/components/AnimalDetails.tsx` (legacy dialog) to remove the redundant, half-wired UI.
- On `src/pages/AnimalDetails.tsx`: add a "Message Breeder" button that opens the existing chat (create/open a 1:1 chat room via `chat_rooms` + `chat_participants` and navigate to `/messages?room=...`). "Schedule Visit" / "Send Inquiry" / "Call" already work — leave them.

---

## 2. Breeder Dashboard — full listing CRUD

**Problem:** `ManageListingModal` only surfaces stats, inquiries and appointments. There is no way to edit price/description/status, mark as sold, or delete a listing.

**Fix (`src/components/ManageListingModal.tsx`):**
- Add a third tab **"Edit Listing"** with a form (name, breed, species, price, age, gender, description, vaccination_status, health_status, registration_number, status dropdown: available / reserved / sold / paused, plus the image uploader from `src/components/animals/AnimalImageUploader.tsx`). Saves with an `UPDATE` on `animals` scoped to `breeder_id = auth.uid()`.
- Add a **"Delete Listing"** destructive action with a confirm dialog. Soft-delete by setting `status='removed'` (keeps history/analytics intact) — or hard-delete if the row has no bids/inquiries/appointments. Refresh dashboard on success.
- Add quick-status buttons in the header ("Mark Sold", "Mark Reserved", "Pause").
- Ensure `useBreederDashboardStats` re-fetches after edit/delete (invalidate or expose a `refresh()`).

Verify RLS on `animals` already allows `UPDATE`/`DELETE` where `breeder_id = auth.uid()`; add/adjust policies if missing.

---

## 3. Business profile — LinkedIn-style manage + propagate to Find Breeders

**Problem A:** `CreateBusinessProfileModal` only inserts; there is no edit or delete UI for the business profile.

**Problem B:** `src/hooks/useBreeders.tsx` reads `profiles` (full_name, city, bio…) instead of `business_profiles`. Anything a breeder edits in their business profile never shows on the Breeders page or `BreederProfile`.

**Fix:**
- Refactor `CreateBusinessProfileModal` → `BusinessProfileModal` with a `mode: 'create' | 'edit'` prop, pre-fills existing data via `SELECT` on `business_profiles`, uses `upsert` on save. Add a "Delete Business Profile" action (with confirm). Add logo/cover image upload to the `profile-photos` bucket.
- Update `BreederDashboard`:
  - When `hasBusinessProfile` is true, show a **"My Business Profile"** card (logo, business_name, description, specializations, breeds, services) with **Edit** and **Delete** buttons that reuse the modal in edit mode.
  - Move the "Create Profile" alert into that same section when no profile exists.
- Rewrite `src/hooks/useBreeders.tsx` to source from `business_profiles` (joined with `profiles` for owner avatar/location fallback) — filter `business_type='breeder' AND is_active=true`. Compute `activeListings` from `animals` joined by `user_id`. Use `business_logo_url`, `business_name`, `business_description`, `specializations`, `available_breeds`, `services_offered`, `years_in_business`.
- Update `src/pages/BreederProfile.tsx` and `src/components/BreederCard.tsx` to consume the same shape so edits propagate everywhere.

---

## 4. Redundant / non-functional components to remove or wire up

- **Delete** `src/components/AnimalDetails.tsx` (legacy modal, duplicated by `pages/AnimalDetails.tsx`).
- **Delete** `src/components/AnimalDetailsModal.tsx` (stub CTAs).
- **Breeder Dashboard "Breeding Records" tab**: currently just a placeholder. Either (a) hide the tab until real, or (b) point it at `pet_health_records` / `pet_ownership_history` for animals owned by this breeder. Recommend (a) for this pass and file (b) as a follow-up.
- **"Analytics" tab in dashboard**: duplicates the "Analytics" quick-action button. Collapse into one (keep the modal, drop the tab).
- **`ScheduleModal`, `InquiriesModal`, `DocumentUploadModal`** — verify they're wired to real data; if any are placeholder stubs, mark them for a follow-up rather than exposing dead buttons. (I'll audit during build and report.)

---

## Technical notes

- No schema changes strictly required if `animals` and `business_profiles` already allow owner `UPDATE`/`DELETE` under RLS. If linter shows missing policies, add:
  - `animals`: UPDATE/DELETE `USING (breeder_id = auth.uid())`.
  - `business_profiles`: UPDATE/DELETE `USING (user_id = auth.uid())`.
- Chat DM helper: reuse existing `chat_rooms` (type='direct') pattern; if a helper doesn't exist, add a small `getOrCreateDirectRoom(otherUserId)` in `src/lib/`.
- Keep all mutations under `useAuth().user` guard and toast success/error.

---

## Deliverable order

1. Fix Animals card → single source of truth on `/animals/:id` + add Message button.
2. Extend `ManageListingModal` with Edit/Delete/Status.
3. Business profile edit/delete modal + dashboard "My Business Profile" card.
4. Rewrite `useBreeders` + `BreederProfile` to read `business_profiles`.
5. Prune redundant components/tabs.