
# Phase 1 + 2 Implementation: Smarter Ranking + Watch-Time as Primary Signal

This is a **DB-only change** — no frontend edits required. The existing `useFYPAlgorithm` hook already calls `get_fyp_content` and `useVideoInteraction` already logs `view`/`complete`/`skip` to `content_interactions`. We just need to make the algorithm actually *use* those signals.

## What gets built

### 1. New aggregate columns on `community_posts`
- `avg_completion_rate numeric default 0` — average % watched across all viewers
- `avg_watch_seconds numeric default 0` — average seconds watched
- `total_watches integer default 0`
- `total_completes integer default 0`
- `total_skips integer default 0`

### 2. Trigger on `content_interactions`
After every insert of type `view` / `complete` / `skip` for a `post`, recompute that post's aggregates from all interactions. Keeps the numbers always-fresh without a cron job.

### 3. New helper function `get_author_affinity(user_id, author_id)`
Returns a numeric score representing how much a user engages with a specific author over the last 30 days:
- like = 5, complete = 4, share = 10, view = 1, skip = -3
- Comments via `community_comments` = 6
- Plus +20 if the user follows the author

### 4. Rewrite `get_fyp_content` with weighted multi-factor scoring

```text
score =  (post.avg_completion_rate * 1.5)        -- watch-time is king
       + (post.avg_watch_seconds * 0.3)
       + (author_affinity(user, author) * 2.0)   -- creators you love
       + (decayed_interest_match * 2.5)          -- tag interests w/ 14d half-life
       + (velocity_score * 1.0)                  -- (likes+2*comments+5*shares) / hours_old
       + (recency_exp_decay * 50)                -- exp(-hours_old / 12)
       + (video_bonus: 30 if video)
       + (verified_breeder_bonus: 20)
       - (skip_penalty: 25 if user skipped this author in last 7d)
```

Replaces the current stepped recency tiers and ignored watch-time.

### 5. Backfill existing data
One-time UPDATE to populate the new aggregate columns for all existing posts using current `content_interactions` data.

## Files Changed
- **Database migration only** (new columns, trigger, 2 functions, 1 backfill)
- **No frontend changes** — `useFYPAlgorithm` and `useVideoInteraction` already wire up correctly

## Why no frontend work is needed
- `logWatchProgress` already logs `view` at 25% and `complete` at 90% with duration/percentage ✅
- `logSkip` already logs skips with watch_duration ✅
- `useFYPAlgorithm` already calls `get_fyp_content(p_user_id, p_limit, p_offset)` and renders the returned items ✅

The new function keeps the exact same signature and return columns, so it's a drop-in replacement.

## Expected impact
- Posts that hold attention surface to the top (the single biggest TikTok lever)
- Creators a user repeatedly engages with appear more often
- Posts the user keeps skipping fade away
- Stale interests decay instead of dominating forever
- Smooth recency curve eliminates the "cliff" at 24h where good content vanishes

## Out of scope (saved for Phase 3+4)
- Diversity / exploration injection
- `seen_posts` de-duplication
- Session pacing / variable rewards
- Streaks, push notifications
- Double-tap-to-like UI
