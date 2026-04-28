## Problem

On the Home Screen (`src/pages/Index.tsx`), there is no visible way for users to create a post or video. The page already has:
- `showCreatePost` state and `CreatePostModal` wired up
- `showVideoUpload` state and `VideoUploadModal` wired up
- A `handleCreateClick` handler with auth-guard logic

…but nothing renders a button to trigger them. There's also already a reusable `CreateContentFAB` component (`src/components/feed/CreateContentFAB.tsx`) that presents both Video + Post options in a clean dialog — but it isn't mounted anywhere on the Home Screen.

## Solution

Mount the existing `CreateContentFAB` on the Home Screen. This is the lowest-friction, highest-UX fix because:
- The component already exists and matches the app's visual language (gradient circular FAB, `bottom-24 right-4` so it floats above the bottom nav)
- It gives users access to **both** post and video creation from a single discoverable entry point
- It avoids cluttering the immersive vertical-feed header

## Changes

### 1. `src/pages/Index.tsx`
- Import `CreateContentFAB` from `@/components/feed/CreateContentFAB`
- Render `<CreateContentFAB />` inside the main container, passing:
  - `onCreatePost`: calls existing `handleCreateClick()` (which already auth-guards and opens the post modal)
  - `onCreateVideo`: auth-guard then `setShowVideoUpload(true)`
- Place it after `<MobileNavbar />` so it floats above the nav (the FAB uses `bottom-24` which already clears the navbar)

### 2. Auth guard for video creation
Extract the auth-check from `handleCreateClick` into a small helper (or inline it) and reuse it for the video path so unauthenticated users get the same toast + redirect to `/login`.

## Result

A single `+` button appears at the bottom-right of the Home Screen. Tapping it opens a sheet with two clearly labeled options (Video / Post), matching the pattern used elsewhere in the app and keeping the immersive feed UI uncluttered.