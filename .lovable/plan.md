## Goal

Give users Facebook-grade control over their posts (create → edit → delete → privacy → audience), and make sure those posts surface in the feed for followers and topic-matched viewers.

## Current state (audited)

- `community_posts` has author updates allowed and INSERT scoped to `auth.uid() = author_id`, but **no DELETE policy** — users currently cannot delete their own posts.
- No `privacy` / `visibility` column → cannot do public / followers-only / private.
- `CreatePostModal` posts text + tags, but **image attachments are never uploaded to Storage** (only `URL.createObjectURL` blob refs are saved).
- No edit UI, no post management screen, no "My Posts" view.
- Feed: For You uses `get_fyp_content` (good), Following branch already exists in `useFYPAlgorithm`. Both ignore privacy because the column doesn't exist yet.
- No comment delete policy, no report-post flow.

## Plan

### 1. Database — ownership, privacy, soft-delete

Single migration adding:
- `community_posts.visibility text` ∈ `'public' | 'followers' | 'private'`, default `'public'`.
- `community_posts.deleted_at timestamptz` (soft delete so feed/aggregates stay consistent).
- `community_posts.edited_at timestamptz` + trigger to set it on content change.
- New **DELETE policy**: author OR admin.
- Rewrite SELECT policy so a viewer sees a post only when:
  - `status='published'` AND `deleted_at IS NULL` AND (
    - `visibility='public'`, OR
    - `visibility='followers'` AND viewer follows author, OR
    - viewer = author, OR
    - viewer is admin
    )
- Add `community_comments` DELETE policy for author + post author + admin (FB-style: post owner can remove comments on their post).
- `post_reports` table (id, post_id, reporter_id, reason, status, created_at) with RLS so users can report and admins can review.
- Update `get_fyp_content` to filter `deleted_at IS NULL` and respect `visibility` (only `public`, plus `followers` when viewer follows author).

### 2. Storage — real image uploads

- Reuse existing `community-posts` public bucket.
- New helper `uploadPostImages(files, userId)` → uploads to `community-posts/{userId}/{postId-or-uuid}/{filename}`, returns public URLs.
- Wire `CreatePostModal` submit to upload attachments first, then insert post with the resulting URL array (replaces blob URLs).

### 3. UI — Facebook-style post controls

- **PostCard menu (three-dot)** on every post in the feed and on profile:
  - If viewer = author: Edit post, Delete post, Change audience.
  - If viewer ≠ author: Report, Unfollow author, Hide (uses existing `seen_posts`).
- **EditPostModal** — reuses `CreatePostModal` form; pre-fills title, content, tags, images, visibility; on save updates row + bumps `edited_at`; shows "Edited" label in UI when set.
- **DeleteConfirmDialog** → soft-delete (sets `deleted_at`), optimistic removal from feed.
- **Audience selector** (Public / Followers / Only me) added to `CreatePostModal` and `EditPostModal`, default Public — mirrors FB's audience picker.
- **"Your Posts" tab** on Profile page listing the user's posts with inline edit/delete and visibility badge.

### 4. Feed integration

- **For You**: already RPC-driven; only change is the privacy/deleted_at filter inside `get_fyp_content`.
- **Following**: already implemented in `useFYPAlgorithm`; add `.is('deleted_at', null)` and ensure followers-visibility posts come through (they will, because viewer follows author).
- **Tag/related-content boost**: extend FYP scoring to add a bonus when a candidate post's `tags` overlap with the viewer's top `user_interests` (table already exists and is populated by `update_user_interests_from_interaction`).
- After create / edit / delete, call `refresh()` on the feed so the change is visible immediately.

### 5. Safety + UX polish

- Toasts on every action (created, updated, deleted, reported).
- "Edited" indicator when `edited_at IS NOT NULL`.
- Empty state on "Your Posts" with a CTA to create one.
- Author-only menu items are gated client-side AND enforced by RLS — never trust the client.

## Files touched

- New migration (visibility, deleted_at, edited_at, policies, post_reports, FYP function update).
- `src/lib/uploadPostImages.ts` (new).
- `src/components/CreatePostModal.tsx` — real uploads + audience picker.
- `src/components/EditPostModal.tsx` (new).
- `src/components/PostActionsMenu.tsx` (new) — three-dot menu.
- `src/components/feed/VideoFeedItem.tsx` — mount the menu.
- `src/components/PostCard.tsx` — mount the menu + "Edited" label.
- `src/components/ProfilePage.tsx` — "Your Posts" tab using a new `useMyPosts` hook.
- `src/hooks/useMyPosts.tsx` (new), `src/hooks/usePostMutations.tsx` (new: edit, delete, report).
- `src/hooks/useFYPAlgorithm.tsx` — add `deleted_at` filter on Following/Trending branches and call `refresh` after mutations.

## Out of scope (ask if you want them)

- Scheduled posts, post drafts, post analytics for authors, reaction types beyond like, share-to-DM.

Confirm and I'll switch to build mode and ship it.
