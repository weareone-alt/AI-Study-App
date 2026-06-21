# Components

## shadcn/ui Base Components

Installed via `npx shadcn add <component>`. Located in `src/components/ui/`.

Currently installed:

- `button` — base button component

Additional components will be added as features require them.

## Custom Components

Project-specific components live in `src/components/` (shared) or inside their feature directory in `src/features/`.

### Empty State

A reusable component for when there is no data to display. Used across all content areas.

**Props:**

- `icon` — Lucide icon component
- `title` — short headline (e.g., "No study materials")
- `description` — supporting text (e.g., "Upload your notes to get started")
- `action` — optional button (label + onClick or href)

**Usage examples:**

| Context                       | Title                   | Description                                          | Action           |
| ----------------------------- | ----------------------- | ---------------------------------------------------- | ---------------- |
| Dashboard (no uploads)        | No study materials      | Upload your notes, PDFs, or documents to get started | Upload Materials |
| Quizzes (none generated)      | No quizzes yet          | Generate a quiz from your uploaded materials         | Go to Upload     |
| Flashcards (none available)   | No flashcards available | Upload study materials to create flashcards          | Upload Materials |
| Summaries (none generated)    | No summaries yet        | Summaries will appear here after processing          | Go to Upload     |
| Study guides (none available) | No study guides         | Upload materials and generate a study guide          | Upload Materials |

### Loading States

Used when pages or sections are loading data or waiting for AI processing.

**Patterns:**

- Route-level: `loading.tsx` in each route directory (Next.js Suspense boundary)
- Section-level: inline skeleton or spinner within a page section

Loading states should indicate progress without blocking the full UI. Use skeleton placeholders for known layouts, spinners for unknown-length operations.

### Error States

Used when something goes wrong.

**Patterns:**

- Route-level: `error.tsx` in each route directory (Next.js error boundary)
- Includes: error message, retry button
- Global: `not-found.tsx` for invalid routes

Error states should be helpful, not technical. Show what went wrong in plain language and offer a way to recover.

## Conventions

- One component per file
- File name matches component name (PascalCase)
- Props typed with an interface
- Export as default or named (be consistent within a feature)

## Accessibility Conventions

- All icon-only buttons must have an `aria-label`
- Use semantic HTML elements (`nav`, `main`, `section`, `header`, `footer`)
- Maintain proper heading hierarchy (`h1` > `h2` > `h3`, no skips)
- Interactive elements must have visible focus indicators
- Use `aria-live` regions for dynamic content updates (AI processing status, quiz scores)
- All form inputs must have associated labels
- Color must not be the only way to convey information (pair with icons or text)
