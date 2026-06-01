## Goal
Make three currently broken/mocked areas fully functional end-to-end:
1. Breeder Information card on the Animal Details page
2. Breeders directory (currently hardcoded sample data)
3. Animal photo pipeline (currently always `/placeholder.svg`)

All three already have the required DB tables (`appointments`, `inquiries`, `profiles`, `user_favorites`) — no new tables needed except a storage bucket for animal images.

---

## Part 1 — Breeder Information card (`src/pages/AnimalDetails.tsx`)

**New components** (buyer-facing, replacing the breeder-dashboard modals that were wrongly wired up):

- `src/components/animals/RequestVisitModal.tsx`
  - Props: `animalId`, `breederId`, `animalName`, `isOpen`, `onClose`
  - Fields: date+time picker, duration (30/60/90 min), optional `visitor_notes`
  - On submit: `insert into appointments { animal_id, breeder_id, visitor_id: auth.uid(), scheduled_date, duration_minutes, visitor_notes, status: 'pending' }`
  - Toast on success, close modal.

- `src/components/animals/SendInquiryModal.tsx`
  - Props: `animalId`, `breederId`, `animalName`, `isOpen`, `onClose`
  - Fields: `subject`, `message` (textarea)
  - On submit: `insert into inquiries { animal_id, breeder_id, buyer_id: auth.uid(), subject, message, status: 'open' }`
  - Toast on success.

**Edits to `AnimalDetails.tsx`:**
- Remove the commented-out imports and replace with the two new modals.
- Guard both CTAs with the existing `useAuthGuard.requireAuth` pattern (consistent with the rest of the app).
- Block the buyer from sending an inquiry / scheduling on their own animal (`user.id === animal.breeder_id`).
- Make the **Heart** in the header persistent: load `user_favorites` for this animal on mount, toggle via `insert`/`delete` (same logic that already lives in `Animals.tsx`). Extract that toggle into `src/hooks/useFavoriteAnimal.tsx` so both pages share it.
- Replace the read-then-write `incrementViews` with a single atomic RPC `increment_animal_views(animal_id uuid)` (security-definer, `update animals set views_count = views_count + 1 where id = $1`).

**DB migration (small):**
- Create `public.increment_animal_views(p_animal_id uuid)` function (security definer, `set search_path = public`). No new tables.

---

## Part 2 — Real Breeders directory

**Files affected:** `src/pages/Breeders.tsx`, `src/components/BreederCard.tsx`, `src/App.tsx` (route), plus a new `src/pages/BreederProfile.tsx` and `src/hooks/useBreeders.tsx`.

- `useBreeders` hook: queries `profiles` where `account_type in ('breeder','company')` and `verification_status = 'verified'`, joined with a count of `animals` (active listings) and an aggregate from `reviews` (rating + count) if that table exists; otherwise fall back to nulls.
- Replace the hardcoded `breeders` array in `Breeders.tsx` with hook output. Map fields:
  - name ← `full_name` or `business_name`
  - location ← `city, state`
  - specialty ← first item of `specialization[]` (already on profile)
  - verified ← `verification_status === 'verified'`
  - image ← `profile_image_url` with fallback
  - activeListings ← count from join
- Move Location/Specialty filter options to **derived from data** instead of a hardcoded TX list.
- `BreederCard`: add a `to={`/breeders/${id}`}` link (already present) and a working favorite heart (new `user_favorite_breeders` table — see migration below).
- Add route `/breeders/:id` → `BreederProfile.tsx`: shows the profile, their active `animals`, contact CTAs (reuse `SendInquiryModal` without an animal ID by making `animalId` optional).
- Delete or hide the duplicate `src/components/FindBreedersPage.tsx`.

**DB migration:**
```sql
-- favorite breeders (mirrors user_favorites for animals)
create table public.user_favorite_breeders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  breeder_id uuid not null,
  created_at timestamptz default now(),
  unique (user_id, breeder_id)
);
grant select, insert, delete on public.user_favorite_breeders to authenticated;
grant all on public.user_favorite_breeders to service_role;
alter table public.user_favorite_breeders enable row level security;
create policy "users manage own favorite breeders"
  on public.user_favorite_breeders for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
```
- Also make `inquiries.animal_id` nullable (currently NOT NULL) so a buyer can inquire from a breeder profile without selecting an animal. Migration: `alter table public.inquiries alter column animal_id drop not null;`

---

## Part 3 — Animal photo pipeline

**Files affected:** `src/components/AddAnimalModal.tsx`, `src/pages/Animals.tsx`, `src/pages/AnimalDetails.tsx`, `src/components/EnhancedAnimalCard.tsx`, plus a new `src/components/animals/AnimalImageUploader.tsx`.

- **DB migration:**
  ```sql
  alter table public.animals add column if not exists images text[] default '{}';
  insert into storage.buckets (id, name, public)
    values ('animal-images', 'animal-images', true)
    on conflict do nothing;

  create policy "Animal images public read"
    on storage.objects for select
    using (bucket_id = 'animal-images');

  create policy "Breeders upload to own animal folder"
    on storage.objects for insert to authenticated
    with check (bucket_id = 'animal-images'
      and auth.uid()::text = (storage.foldername(name))[1]);

  create policy "Breeders update own animal files"
    on storage.objects for update to authenticated
    using (bucket_id = 'animal-images'
      and auth.uid()::text = (storage.foldername(name))[1]);

  create policy "Breeders delete own animal files"
    on storage.objects for delete to authenticated
    using (bucket_id = 'animal-images'
      and auth.uid()::text = (storage.foldername(name))[1]);
  ```
  Path convention: `animal-images/{breeder_user_id}/{animal_id}/{uuid}.{ext}`.

- `AnimalImageUploader`: multi-file drop zone (max 6, ≤5 MB each, jpg/png/webp). On select: upload each, then `getPublicUrl`, then return the array.
- `AddAnimalModal`: insert animal first (to get `id`), then upload images, then `update animals set images = $1`.
- `Animals.tsx`: stop hardcoding `images: ['/placeholder.svg']` — use `animal.images` (fall back to placeholder only when empty).
- `AnimalDetails.tsx`: add an image gallery (main image + thumbnails) using `animal.images`.
- `EnhancedAnimalCard` & `AnimalDetailsModal`: same fallback rule.

---

## Order of execution
1. Run the consolidated migration (favorites table, inquiry nullable, animals.images column, storage bucket + policies, `increment_animal_views` RPC).
2. Build shared hooks (`useFavoriteAnimal`, `useBreeders`) and the `AnimalImageUploader`.
3. Build the two buyer modals and wire them into `AnimalDetails.tsx`; fix the favorite heart and view-count RPC.
4. Rewrite `Breeders.tsx` against live data, add `BreederProfile` page and route, retire `FindBreedersPage`.
5. Wire image uploads into `AddAnimalModal` and surface real images everywhere they're shown.

## Out of scope (explicitly)
- Bidding flows, escrow, chat, rewards system, EducationalCenter, PictureSearch, admin profile saves — flagged earlier but not requested for this plan.
- No design overhaul; reuse existing shadcn primitives and tokens.

## Approx. surface area
~3 new components, 1 new page, 2 new hooks, 1 migration, ~5 edited files. No breaking changes to existing rows.
