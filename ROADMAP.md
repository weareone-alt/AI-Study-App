# AI Study App — Roadmap

## Milestone 1: Project Foundation ✓

- [x] Next.js + TypeScript + App Router
- [x] Tailwind CSS + shadcn/ui
- [x] ESLint + Prettier + TypeScript strict mode
- [x] Folder structure
- [x] Documentation
- [x] Responsive shell (mobile-first)
- [x] PWA manifest

## Milestone 2: UI Foundation ✓

- [x] App shell layout (header, navigation, main content area)
- [x] Dark mode toggle
- [x] Mobile navigation
- [x] Base pages (Home, Dashboard, Upload, Study, Settings)
- [x] Design system tokens and typography
- [x] Empty state components (no uploads, no quizzes, no flashcards)
- [x] Loading, error, and not-found pages (`loading.tsx`, `error.tsx`, `not-found.tsx`)
- [x] Settings page (theme preference, app preferences, future AI settings — no account/profile)
- [x] Accessibility (keyboard nav, aria labels, color contrast, screen reader support)

## Milestone 3: File Upload System ✓

- [x] Drag-and-drop upload component
- [x] File type validation (PDF, Word, PowerPoint, TXT, MD, images)
- [x] File size validation (250MB per file, 50 files max)
- [x] File list with preview info and remove action
- [x] Configurable upload constants
- [x] Upload status types (ready, validating, error, processing, completed)
- [x] Progress field prepared for future backend uploads

## Milestone 4: Document Processing ✓

- [x] PDF text extraction (pdf-parse)
- [x] DOCX text extraction (mammoth)
- [x] TXT/MD text reading
- [x] Text cleaning and normalization
- [x] Text chunking for AI preparation
- [x] ProcessedDocument type (id, filename, fileType, fileSize, text, wordCount, characterCount, chunks, createdAt, status)
- [x] Server action for processing
- [x] Processing status UI (processing → completed with word/chunk count)
- [x] Error handling for unsupported/empty files

## Milestone 5: AI Study Generation ✓

- [x] Provider-independent AI client (AIProvider interface)
- [x] Multi-provider support (Anthropic, OpenAI, Gemini, Groq)
- [x] Single-request study pack generation
- [x] QuizConfig support (questionCount, difficulty, questionTypes)
- [x] Combined prompt template (summary + flashcards + quiz + study guide + glossary)
- [x] JSON response parsing and validation
- [x] Generation status tracking (idle, generating, completed, error)
- [x] Server action for generation
- [x] Generate Study Pack button in upload flow
- [x] localStorage persistence for study packs

## Milestone 6: Study Experience ✓ (QA Passed)

- [x] Study pack detail page (/study/[id]) with tabbed viewer
- [x] Summary tab (formatted paragraphs)
- [x] Flashcard viewer (flip animation, prev/next, progress, shuffle, restart, keyboard nav)
- [x] Quiz interface (multiple choice, true/false, short answer, scoring, explanations, retry)
- [x] Quiz setup screen (count, difficulty, types, mode)
- [x] On-demand quiz generation from study page
- [x] Quiz type enforcement (only user-selected types returned)
- [x] Study guide reader (sections with clean typography)
- [x] Glossary viewer (alphabetical list, search filter)
- [x] Missing study pack handling (not-found state)
- [x] Final QA: 28/28 app tests pass (study pack, quiz, parser, storage, errors, build)

## Milestone A: Production AI Pipeline ✓

- [x] A1: AI Orchestrator (provider selection, timeout, retry, logging)
- [x] A2: Response Parser (markdown stripping, JSON extraction, truncation repair)
- [x] A3: Validation Layer (quiz validator, study pack validator, canonical schema)
- [x] A4: Normalization Layer (type aliases, deterministic output, deduplication)
- [x] A5: Service Layer (single entry point, full pipeline, ServiceResult type)
- [x] A6: Safety Pipeline (retry system, fallback data, timeout handler)
- [x] E2E Pipeline Testing (26/26 app tests pass)

## Milestone 7: PWA and Deployment

- [ ] PWA icons and offline support
- [ ] Performance optimization
- [ ] Deployment configuration
