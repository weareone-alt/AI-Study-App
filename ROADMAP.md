# AI Study App — Roadmap

## Milestone 1: Project Foundation ✓

- [x] Next.js + TypeScript + App Router
- [x] Tailwind CSS + shadcn/ui
- [x] ESLint + Prettier + TypeScript strict mode
- [x] Folder structure
- [x] Documentation
- [x] Responsive shell (mobile-first)
- [x] PWA manifest

## Milestone 2: UI Foundation ← current

- [ ] App shell layout (header, navigation, main content area)
- [ ] Dark mode toggle
- [ ] Mobile navigation
- [ ] Base pages (Home, Dashboard, Upload, Study, Settings)
- [ ] Design system tokens and typography
- [ ] Empty state components (no uploads, no quizzes, no flashcards)
- [ ] Loading, error, and not-found pages (`loading.tsx`, `error.tsx`, `not-found.tsx`)
- [ ] Settings page (theme preference, app preferences, future AI settings — no account/profile)
- [ ] Accessibility (keyboard nav, aria labels, color contrast, screen reader support)

## Milestone 3: File Upload System

- [ ] Drag-and-drop upload component
- [ ] File type validation (PDF, DOCX, PPTX, TXT, MD, images)
- [ ] Upload progress indicator
- [ ] File preview

## Milestone 4: Document Processing

- [ ] Text extraction from uploaded files
- [ ] Content chunking and preparation
- [ ] Processing status UI

## Milestone 5: AI Study Generation

- [ ] AI service integration
- [ ] Summary generation
- [ ] Flashcard generation
- [ ] Quiz generation
  - [ ] Quiz config layer (count, difficulty, question types, mode, topics)
  - [ ] AI quiz prompt construction (separate from config)
  - [ ] Response parsing and validation
- [ ] Study guide generation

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
