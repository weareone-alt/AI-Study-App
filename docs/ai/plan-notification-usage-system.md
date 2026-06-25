# Plan: Notification System + AI Usage System

## Context

The app has a scattered rate limit display (only works for Groq, 3 components poll independently every 30s) and a toast system that was built but never wired up. The user wants two clean, separate systems:

1. **Notification System** — standalone, any code can send notifications, toasts are just one consumer
2. **AI Usage System** — tracks API usage for ALL providers, shows color-coded percentages, fires notifications when low

## System 1: Notification System

**Architecture:** Vanilla TypeScript event bus (no React Context, no Provider wrapping)

**New files:**
- `src/lib/notifications/types.ts` — `Notification`, `NotificationType`, `NotificationListener`
- `src/lib/notifications/notification-bus.ts` — `notify(message, type)` + `subscribe(listener)` (~25 lines)

**Modified files:**
- `src/components/toast.tsx` — rewrite: remove `ToastProvider`/`useToast`, become `ToastContainer` that subscribes to bus
- `src/app/(app)/layout.tsx` — replace `<ToastProvider>` wrapper with `<ToastContainer />` sibling

**Usage anywhere in the app:**
```ts
import { notify } from "@/lib/notifications/notification-bus";
notify("Study pack saved!", "success");
```

## System 2: AI Usage System

**Architecture:** Server-side tracker + client-side store with subscriptions

**New files:**
- `src/lib/usage/types.ts` — `UsageSnapshot`, `UsageStatus` (full/good/half/low/critical/unlimited)
- `src/lib/usage/usage-limits.ts` — default request limits per provider
- `src/lib/usage/usage-tracker.ts` — server-side: sliding window request counter + header storage
- `src/lib/usage/usage-store.ts` — client-side: holds state, emits changes, triggers notifications when status drops
- `src/lib/usage/use-usage.ts` — React hook for components
- `src/components/usage-sync.tsx` — single periodic sync (replaces 3x independent polling)

**Modified files:**
- `src/lib/ai/orchestrator/ai-orchestrator.ts` — call `recordRequest()` after every `complete()` (success + failure)
- `src/components/sidebar.tsx` — remove polling, use `useUsage()` hook
- `src/components/provider-status.tsx` — remove polling, use `useUsage()` hook
- `src/app/(app)/settings/ai-settings.tsx` — remove `getRateLimitAction`, use `useUsage()`

**Deleted files:**
- `src/lib/rate-limit.ts` — replaced by usage system

**How all providers get tracked:**
| Provider | Data source | What's tracked |
|----------|------------|----------------|
| Groq | Real API headers | requests + tokens remaining |
| OpenAI | Local counting | requests in 1-min window vs default limit |
| Anthropic | Local counting | requests in 1-min window vs default limit |
| Gemini | Local counting | requests in 1-min window vs default limit |
| Ollama | None (local) | Shows "unlimited" with blue dot |

**Status tiers + colors:**
- `full` (>75%) → green-500
- `good` (>50%) → green-400
- `half` (>25%) → amber-400
- `low` (>0%) → orange-500
- `critical` (0%) → red-600
- `unlimited` (Ollama) → blue-400

**Connection between systems:** `usage-store.ts` calls `notify()` when status transitions to low/critical. That's the only coupling point.

## Implementation Order

1. Notification system (independent, no dependencies)
2. Usage tracker (server-side)
3. Usage store + hook (client-side)
4. Wire orchestrator → tracker
5. Migrate sidebar, provider-status, ai-settings to use `useUsage()`
6. Mount UsageSync in layout
7. Delete rate-limit.ts, remove getRateLimitAction
8. Line-by-line bug check

## Known Bugs to Fix (as of June 26, 2026)

- Flashcard `useCallback` after early return — FIXED this session but laptop code may reintroduce
- Glossary uses Groq even after switching to Ollama — need full page refresh after provider change
- Settings "Resets in" shows frozen snapshot, not live countdown — needs Usage System
- Toast system (`useToast`) is mounted but zero consumers — needs Notification System
- `describeError` wrongly says "API key invalid" for Ollama timeout — keyword matching too broad

## Verification

- `npm run build` passes
- `npm test` passes (91+ tests)
- Call `notify("test", "info")` from browser console → toast appears
- Generate any AI content → sidebar/pill updates immediately
- Switch providers → usage resets, no stale data
- Use Groq until rate limit drops → orange/red dot appears + warning toast
- Ollama shows blue "unlimited" dot
