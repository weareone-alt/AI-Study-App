# AI Study App — Project Overview

## Purpose

A free, personal/school AI study tool. Not a SaaS — no accounts, no payments, no subscriptions.

## Core Workflow

1. Student uploads study materials (PDF, DOCX, PPTX, TXT, Markdown, images)
2. AI processes the content
3. App generates a study pack: summaries, flashcards, quizzes, study guides, glossaries, AI explanations
4. Student studies using the generated materials

## Target Devices

- Windows / Mac desktop
- iPhone / iPad
- Android phones / tablets
- Mobile-first, responsive design

## Architecture

```
UI Layer → Application Logic → Services → AI Processing
```

Each layer is kept separate. AI logic, file processing, and business rules do not live inside UI components.

## Quiz System

The quiz feature is a core study tool. Students configure a quiz from their uploaded material, take it, and receive detailed results.

**Configuration options:**

- Question count: 5, 10, 15, 20, or custom
- Difficulty: Easy, Medium, Hard, Expert
- Question types: Multiple choice, True/False, Short answer, Fill in the blank
- Quiz modes: Quick Review, Study Mode, Exam Mode
- Topic selection from uploaded material

**Results include:** score, explanations, mistake breakdown, weak area identification, and recommended review topics.

**Architecture rule:** Quiz configuration (user selections, modes, difficulty) is kept separate from AI generation logic (prompt construction, response parsing). The config layer defines _what_ to generate; the AI layer defines _how_.

## Empty States

The app will frequently have no data (first launch, no uploads yet, no generated content). Every content area must handle the empty case with a clear, friendly message and a call to action.

**Required empty states:**

- No study materials uploaded
- No quizzes generated
- No flashcards available
- No summaries generated
- No study guides available

Empty states use a reusable `EmptyState` component with: icon, title, description, and optional action button.

## Settings

Settings is **not** an account/profile page. There is no login.

**Settings includes:**

- Theme preference (light / dark / system)
- App preferences (future: default quiz count, preferred difficulty)
- AI settings placeholder (future: AI provider, model selection)

**Settings does not include:**

- Account info
- Login / logout
- Profile picture
- Email or username

## Loading and Error Handling

AI processing takes time. Every route that may load data needs proper loading and error states.

**Required files per route group:**

- `loading.tsx` — shown while the page loads or data is being fetched
- `error.tsx` — shown when something goes wrong (with retry action)
- `not-found.tsx` — shown for invalid routes

These use Next.js App Router conventions and render automatically.

## Accessibility

The app must be usable by everyone.

**Requirements:**

- Full keyboard navigation (all interactive elements reachable via Tab, operable via Enter/Space)
- Proper aria labels on icons, buttons, and interactive elements
- Good color contrast (WCAG AA minimum — 4.5:1 for text, 3:1 for large text)
- Screen reader friendly components (semantic HTML, proper heading hierarchy, live regions for dynamic content)
- Visible focus indicators on all interactive elements
- Skip-to-content link

## Key Decisions

- **No auth:** This is a personal tool, not a multi-tenant platform.
- **Next.js App Router:** Server components by default, client components where needed.
- **shadcn/ui:** Copy-paste component library — no runtime dependency lock-in.
- **Modular AI:** Prompts, services, and configuration are separate from the frontend.
- **Quiz config separation:** Quiz settings (count, difficulty, mode, types) live in a config/UI layer, never inside AI prompt logic.
- **No account settings:** Settings page covers theme, app preferences, and AI config — never user profiles or auth.
