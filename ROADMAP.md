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

## Milestone 5: AI Study Generation ← current

- [ ] Provider-independent AI client (AIProvider interface)
- [ ] Anthropic provider (Claude Haiku/Sonnet)
- [ ] OpenAI provider stub (prepared for future)
- [ ] Single-request study pack generation
- [ ] QuizConfig support (questionCount, difficulty, questionTypes)
- [ ] Combined prompt template (summary + flashcards + quiz + study guide + glossary)
- [ ] JSON response parsing and validation
- [ ] Generation status tracking (idle, generating, completed, error)
- [ ] Server action for generation
- [ ] Generate Study Pack button in upload flow

## Milestone 6: Study Experience

- [ ] Flashcard viewer (flip, navigate, shuffle)
- [ ] Quiz interface
  - [ ] Quiz setup screen (configure count, difficulty, type, mode, topics)
  - [ ] Question display (multiple choice, true/false, short answer, fill in the blank)
  - [ ] Quiz modes (Quick Review, Study Mode, Exam Mode)
  - [ ] Results screen (score, explanations, mistakes, weak areas, recommended review)
- [ ] Summary and study guide reader
- [ ] Glossary viewer

## Milestone 7: PWA and Deployment

- [ ] PWA icons and offline support
- [ ] Performance optimization
- [ ] Deployment configuration
