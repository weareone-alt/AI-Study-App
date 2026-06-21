# Frontend Architecture

## Stack

- **Next.js** with App Router (server components by default)
- **TypeScript** with strict mode
- **Tailwind CSS v4** for styling
- **shadcn/ui** for UI components

## Directory Structure

```
src/
  app/          → Routes, layouts, pages (Next.js App Router)
  components/   → Shared UI components
    ui/         → shadcn/ui base components
  features/     → Feature modules (upload, study, etc.)
  hooks/        → Custom React hooks
  lib/          → Shared utilities (cn, config)
  types/        → TypeScript type definitions
  utils/        → Pure helper functions
```

## Conventions

- Server components by default; add `"use client"` only when needed
- Feature code lives in `features/` with co-located components, hooks, and types
- Shared components go in `components/`
- Path alias: `@/*` maps to `src/*`

## Responsive Design

- Mobile-first approach
- Breakpoints via Tailwind (`sm`, `md`, `lg`, `xl`)
- Touch-friendly targets (min 44px)
- Safe area handling for notched devices
