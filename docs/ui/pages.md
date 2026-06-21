# Pages

## Planned Pages

| Route        | Purpose                                    | Milestone |
| ------------ | ------------------------------------------ | --------- |
| `/`          | Landing page (hero, features, CTA)         | 2         |
| `/dashboard` | Welcome, recent materials, quick actions   | 2         |
| `/upload`    | Upload study materials                     | 3         |
| `/study`     | View and interact with results             | 6         |
| `/settings`  | Theme, app preferences, future AI settings | 2         |

## Settings Page

Settings is **not** a user profile. There is no login or account system.

**Sections:**

- Theme preference (light / dark / system)
- App preferences (future: default quiz settings)
- AI settings (future: provider, model)

## App Router Structure

Pages are defined in `src/app/`. The app shell pages use a `(app)` route group for shared sidebar/nav layout.

```
src/app/
  layout.tsx          → Root layout (fonts, metadata, ThemeProvider)
  page.tsx            → Landing page (standalone, no sidebar)
  not-found.tsx       → Global 404 page
  (app)/
    layout.tsx        → App shell (sidebar + mobile nav)
    dashboard/
      page.tsx        → Dashboard
      loading.tsx     → Dashboard loading state
      error.tsx       → Dashboard error state
    upload/
      page.tsx        → Upload page (milestone 3)
      loading.tsx
      error.tsx
    study/
      page.tsx        → Study page (milestone 6)
      loading.tsx
      error.tsx
    settings/
      page.tsx        → Settings page
```

## Loading, Error, and Not-Found Pages

Each route group includes these Next.js convention files:

- **`loading.tsx`** — rendered automatically while the page loads (Suspense boundary). Shows skeleton placeholders or a spinner.
- **`error.tsx`** — rendered when an unhandled error occurs. Shows a friendly message and a retry button. Must be a client component (`"use client"`).
- **`not-found.tsx`** — rendered for invalid routes. Shows a message and a link back to home/dashboard.

These files are required for every route that will load data or call AI services.
