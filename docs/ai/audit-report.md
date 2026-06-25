# Project Roadmap Audit Report

## Current Architecture Map

```
Upload (file-uploader.tsx)
    ↓
File Validation (upload/actions.ts — type, size, extension)
    ↓
Client-Side Text Extraction (extract-pdf-client.ts → pdfjs-dist / mammoth / File.text())
    ↓
Knowledge Extraction (knowledge-extractor.ts → knowledge-prompt.ts)
    ↓
Validation + Normalization (knowledge-extractor.ts → validateKnowledge)
    ↓
Storage (study-pack-storage.ts → localStorage)
    ↓
UI Consumption
    ├── Study View → Summary / Study Guide / Glossary / Flashcards (instant from knowledge OR generate with AI)
    ├── Study View → Quiz (on-demand AI generation, knowledge-enriched context)
    ├── Study View → Concepts (grouped by importance from knowledge)
    ├── Arena View → all features available side-by-side with document
    └── Library → file picker, Export/Import study packs (JSON)

On-Demand AI Generation:
    Server Action → Service (section-service / quiz-service)
        → Orchestrator (provider resolution, retry, timeout)
            → Provider (Ollama / Groq / OpenAI / Anthropic / Gemini)
                → Response Cleaner → JSON Parser → Validator → Normalizer
                    → UI
```

---

## PHASE 0 — STABILITY FOUNDATION

---

### Milestone 0.1 — Complete Testing Foundation

**Status: ✅ Complete (for current scope)**

**What exists:**
- 5 test files in `tests/`: `parser.test.ts`, `validator.test.ts`, `normalizer.test.ts`, `quiz-service.test.ts`, `knowledge.test.ts`
- Test command: `npx tsx --test tests/**/*.test.ts`
- Uses `node:test` + `node:assert` (no external test framework)
- **91 tests total across 15 suites — all passing**
- Parser tests: 12 tests covering response cleaner + JSON parser + study pack parser + quiz parser
- Validator tests: 20 tests covering quiz validation (MC, TF, short answer, type aliases, answer resolution, numeric/letter fallback) + study pack validation
- Normalizer tests: 12 tests covering quiz normalization + study pack normalization
- Quiz service pipeline tests: 12 tests simulating validate → normalize → filter → slice pipeline with mocked data
- Knowledge extraction tests: 27 tests covering `validateKnowledge` (metadata, terms, concepts, relationships, processes, examples, people, questions, commonMistakes), `splitIntoChunks`, `dedupByKey`

**Missing:**
- Storage tests — no tests for `study-pack-storage.ts` (save/load/delete/old-format compatibility)
- Upload action tests — no tests for file validation in `upload/actions.ts`
- AI service mocking — quiz-service.test.ts simulates the pipeline but never mocks the orchestrator; section-service.ts has zero tests
- Edge cases — no tests for empty files, oversized inputs, truncated AI responses

**Risk:** Low.

**Recommendation:** Leave as is for now — critical pipelines are tested. Storage and upload tests can come later.

---

### Milestone 0.2 — Debug Infrastructure Expansion

**Status: ✅ Complete**

**What exists:**
- Full structured debug system in `src/lib/debug/`: `debug-types.ts`, `logger.ts`, `index.ts`
- `DebugEvent` type with: `id`, `timestamp`, `level`, `feature`, `stage`, `message`, `details`, `stack`, `source`, `durationMs`, `sessionId`
- `logInfo()`, `logWarning()`, `logError()`, `logAIEvent()` — all create structured events
- In-memory circular buffer (100 events max) with `getRecentEvents()` / `clearEvents()`
- Sensitive data sanitization (redacts API keys, source text, tokens)
- Dev-only console output (suppressed in production)
- Debug panel UI component for viewing events
- Used extensively across: upload pipeline, knowledge extraction, quiz service, section service, orchestrator

**Missing:**
- No persistent debug log storage (in-memory only, lost on page refresh)
- No error ID correlation across client/server boundary

**Risk:** None.

**Recommendation:** Leave as is — solid for current scale. Persistence can come later in Phase 5.

---

### Milestone 0.3 — Error Recovery System

**Status: ✅ Complete (for current scope)**

**What exists:**
- `ErrorBoundary` component with error ID, retry button, return home, dev-mode stack trace, structured logging
- `error.tsx` Next.js error boundary for dashboard
- Upload pipeline shows error message + retry button when extraction fails
- AI services use `withRetry(1)` wrapping all AI calls with fallback data
- Knowledge extraction retries with `emptyKnowledge()` fallback — upload succeeds even if extraction fails
- Quiz/section generation return `ServiceResult` with error messages, UI shows error + regenerate option
- Storage operations wrapped in try/catch with silent failure
- All service errors include actionable context ("Check your AI provider in Settings")
- All section-actions wrapped in try/catch
- Settings handleTest and handleSave wrapped in try/catch

**Missing:**
- No retry on upload file processing failure (only on knowledge extraction)
- No "improved prompt" retry strategy — just retries the same prompt
- No detection of corrupted/incomplete study packs in storage

**Risk:** Low.

**Recommendation:** Leave as is — all user-facing errors now have actionable messages.

---

## PHASE 1 — DOCUMENT INTELLIGENCE FOUNDATION

---

### Milestone 1.1 — Create DocumentKnowledge Data Model

**Status: ✅ Complete**

**What exists:**
- `knowledge-types.ts` — full type system
- Types: `DocumentMetadata`, `DocumentHeading`, `ExtractedTerm`, `ExtractedConcept`, `ExtractedRelationship`, `ExtractedProcess`, `ExtractedExample`, `ExtractedPerson`, `ExtractedQuestion`, `CommonMistake`
- Shared enums: `ImportanceLevel`, `DifficultyLevel`, `LearningType`
- `DocumentKnowledge` interface containing all categories + `extractedAt` timestamp

**Missing:** Nothing for current needs. Future types documented in skill spec.

**Risk:** None.

**Recommendation:** Leave as is.

---

### Milestone 1.2 — Build Knowledge Extraction Pipeline

**Status: ✅ Complete**

**What exists:**
- `knowledge-extractor.ts` — full pipeline: `extractDocumentKnowledge()` with chunking, validation, merging, deduplication
- `knowledge-prompt.ts` — provider-aware prompts (local vs cloud)
- `validateKnowledge()` — validates all 10 categories with type checking and safe defaults
- Provider-aware limits: 15K/100K input, 90s/180s timeout, 2048/4096 tokens
- Chunking: `splitIntoChunks()` for large documents with `mergeKnowledge()` and `dedupByKey()`
- Integrated with retry system and timeout handler

**Missing:**
- No separate `knowledge-validator.ts` or `knowledge-normalizer.ts` — validation is inline in the extractor
- No quality scoring of extracted knowledge

**Risk:** None.

**Recommendation:** Leave as is — extraction works. Quality improvements come in Milestone 1.4.

---

### Milestone 1.3 — Store Knowledge With Study Packs

**Status: ✅ Complete**

**What exists:**
- `StudyPack.knowledge?: DocumentKnowledge` optional field in `ai-types.ts`
- `file-uploader.tsx` attaches knowledge during upload
- `study-pack-storage.ts` saves/loads packs with knowledge
- Old packs without knowledge load fine (optional field)
- All tabs handle `knowledge?: DocumentKnowledge` gracefully

**Missing:** Nothing.

**Risk:** None.

**Recommendation:** Leave as is.

---

### Milestone 1.4 — Knowledge Quality Improvement

**Status: ✅ Complete (for current scope)**

**What exists:**
- `ImportanceLevel`: critical / important / supporting — on concepts, terms, people
- `DifficultyLevel`: basic / intermediate / advanced — on concepts, terms
- `LearningType`: memorize / understand / apply / calculate — on concepts
- `prerequisites` and `relatedConcepts` on ExtractedConcept
- Concepts Tab groups by importance level with color-coded badges
- Extraction prompts include explicit distribution rules: "DO NOT mark everything as important"
- Concrete examples in prompt: "If you have 10 terms, about 2 critical, 5 important, 3 supporting"

**Missing:**
- No quality scoring of extracted knowledge
- No document type classification
- No keyword extraction as a separate field

**Risk:** None.

**Recommendation:** Leave as is — prompt improvements reduce uniform defaults. Quality scoring is Phase 4.

---

## PHASE 2 — AI GENERATION ENGINE

---

### Milestone 2.1 — Generator Architecture

**Status: ✅ Complete**

**What exists:**
- `section-service.ts` — 4 generators: summary, flashcards, study guide, glossary
- `quiz-service.ts` — quiz generator
- Each accepts optional `DocumentKnowledge`
- Each uses the validate → normalize pipeline
- Flashcards, glossary, summary, study guide all have "Quick" auto-populate from knowledge (zero AI calls)

**Missing:**
- No shared generator base class or pattern — each function repeats the same orchestrator → parse → validate → normalize pipeline

**Risk:** Low — the repetition is manageable at this scale.

**Recommendation:** Leave as is — the pattern works and all features consume knowledge.

---

### Milestone 2.2 — Replace Direct PDF Generation

**Status: ✅ Complete**

**What exists:**
- Upload flow: PDF → Text → Knowledge (one AI call) → stored
- Features consume knowledge from storage, not from re-reading PDF
- Glossary, Study Guide, Summary auto-populate from knowledge (zero AI calls)
- Quiz enriches context with knowledge concepts/terms
- "Regenerate with AI" available as optional enhancement

**Missing:** Nothing — all features auto-populate from knowledge.

**Risk:** None.

**Recommendation:** Leave as is.

---

## PHASE 3 — STUDENT FEATURE UPGRADES

---

### Milestone 3.1 — Quizlet-Level Flashcards

**Status: ✅ Complete**

**What exists:**
- `flashcard-tab.tsx` — flip animation, keyboard navigation, shuffle, progress bar
- `Flashcard` type has: `term`, `definition`, `category?`, `difficulty?`, `example?`, `commonMistake?`
- Flashcard prompt in `section-prompts.ts` creates cards with two-step scan approach
- Generate/Regenerate buttons with AI generation
- Difficulty and category badges displayed on cards
- Expandable example and common mistake details per card
- Deck tracking for restart functionality
- Keyboard shortcut guards for button/input focus
- Difficulty filter dropdown (basic/intermediate/advanced)
- "Quick Cards from Terms" auto-populate from knowledge (zero AI calls)
- Filter resets on generate/restart/populate
- Arrow keys navigate filtered deck correctly

**Missing:**
- No spaced repetition or mastery tracking
- No category grouping/filtering UI

**Risk:** None.

**Recommendation:** Leave as is — spaced repetition is a future phase.

---

### Milestone 3.2 — Advanced Quiz System

**Status: ✅ Complete**

**What exists:**
- 5 question types: multiple choice, true/false, short answer, fill in blank, essay
- Difficulty: easy / medium / hard / expert
- Question count: 5 / 10 / 20 / custom (1-50)
- Quiz modes: practice (feedback after each) / exam (results at end)
- Full quiz setup UI
- Answer validation, retry wrong answers, score percentage, incorrect answer review
- Quiz context enriched with all knowledge categories (concepts, terms, relationships, common mistakes, processes, examples)
- ✅ 6 question strategies: recall, application, comparison, tricky, process, reasoning
- ✅ Scenario/application questions for medium+ difficulty (at least half non-recall)
- ✅ Quiz bugs fixed: try/catch on generation, improved text scoring, stale closure fix
- ✅ Concept coverage tracking: each question tagged with sourceConcept, results show per-concept score with color-coded badges
- ✅ Topic label shown on each question during quiz

- ✅ Question bank: generated questions saved to study pack, deduplicated, "Quick Quiz from Bank" button for instant quizzes without AI

**Missing:** Nothing major — milestone complete.

**Risk:** None.

**Recommendation:** Leave as is.

---

### Milestone 3.3 — Intelligent Glossary

**Status: ✅ Complete**

**What exists:**
- Auto-populates from `knowledge.terms`
- "Quick Glossary" button for instant population from knowledge
- Search/filter functionality
- "Regenerate with AI" button
- Alphabetical sorting
- Difficulty badges (color-coded: green/yellow/purple)
- Related terms display per entry

**Missing:**
- No grouping by category

**Risk:** None.

**Recommendation:** Leave as is.

---

### Milestone 3.4 — Learning Summary System

**Status: ✅ Complete**

**What exists:**
- "Quick Summary from Knowledge" button for instant structured summary
- Sections organized by importance: Key Concepts / Important Topics / Supporting Details / Key People
- Auto-generates from `knowledgeToSummary()` using concepts, people, relationships
- "Regenerate with AI" button for AI-enhanced version
- Two-step scan prompt

**Missing:**
- No exam-focused highlighting

**Risk:** None.

**Recommendation:** Leave as is.

---

### Milestone 3.5 — Advanced Study Guide

**Status: ✅ Complete**

**What exists:**
- "Quick Guide from Knowledge" button for instant structured guide
- Sections: Must Know (Critical) / Should Know (Important) / Good to Know (Supporting) / Common Mistakes to Avoid
- Auto-generates from `knowledgeToSections()` using concepts, examples, common mistakes, prerequisites
- "Regenerate with AI" button for AI-enhanced version

**Missing:**
- No review questions per section

**Risk:** None.

**Recommendation:** Leave as is.

---

## PHASE 4 — AI QUALITY SYSTEM

---

### Milestone 4.1 — AI Output Evaluation

**Status: 🟡 Partially Implemented**

**What exists:**
- Validators check structural correctness
- Normalizers handle deduplication, trimming, empty filtering
- Knowledge extractor checks for empty extraction and retries
- Quiz validator resolves incorrect answer formats

**Missing:**
- No semantic quality evaluation (accuracy, educational value, difficulty distribution)
- No completeness scoring
- No confidence scoring on AI output

**Risk:** Medium — adding evaluation logic could slow generation.

**Recommendation:** Build later — Phase 4 milestone.

---

### Milestone 4.2 — AI Correction Pipeline

**Status: ❌ Not Implemented**

No automatic re-generation or correction of weak AI output.

**Recommendation:** Build later — Phase 4 milestone.

---

## PHASE 5 — BACKEND SUPPORT

---

### Milestone 5.1 — Background Processing

**Status: ❌ Not Implemented**

Upload blocks the UI thread via `startTransition`. No Web Worker or background queue.

**Recommendation:** Build later.

---

### Milestone 5.2 — AI Caching

**Status: ❌ Not Implemented**

No document hashing. Re-uploading the same PDF creates a new extraction.

**Recommendation:** Build later.

---

### Milestone 5.3 — Document Version System

**Status: ❌ Not Implemented**

No versioning, no update history.

**Recommendation:** Build later.

---

## PHASES 6-9

All ❌ Not Implemented: Formula System, Mind Maps, Exam Preparation, AI Tutor, Adaptive Learning, Progress Tracking, Dashboard, Study Planner. These are future phases.

---

## PHASE 10 — PRODUCTION READINESS

---

### Milestone 10.1-10.2 — Deployment + Vercel Protection

**Status: 🟡 Partially Implemented**

**What exists:**
- Deployed to Vercel successfully
- `next.config.ts` with `serverActions.bodySizeLimit = "50mb"` and `serverExternalPackages: ["pdf-parse"]`
- File size validation in upload actions
- Provider-aware timeouts within Vercel's limits
- AI provider configurable via Settings UI (no env vars required)

**Missing:**
- No explicit Vercel function timeout configuration
- No user-facing file size warnings before upload attempt

---

### Milestone 10.3 — Local-First Storage

**Status: ✅ Complete**

localStorage-based, no accounts required.

---

### Milestone 10.4 — Export/Import Study Packs

**Status: ✅ Complete**

**What exists:**
- Export as JSON file per study pack
- Import JSON file to restore study pack with validation
- Import button in both Library header and empty library state
- Invalid JSON handled with error message

**Missing:** Nothing.

**Risk:** None.

**Recommendation:** Leave as is.

---

### Milestone 10.5-10.8 — Cost Protection, Sharing, Privacy, Bug Testing

**Status: ❌ Not Implemented**

These are future milestones.

---

## Current Strengths

1. **Knowledge extraction pipeline is solid** — single AI call during upload, chunking for large docs, validation, deduplication, provider-aware limits
2. **All features auto-populate from knowledge** — flashcards, glossary, summary, study guide all have "Quick" buttons for instant population (zero AI calls)
3. **Quiz system is comprehensive** — 5 question types, difficulty control, practice/exam modes, answer validation with fallback resolution
4. **Parser/cleaner is resilient** — handles markdown fences, truncated JSON, trailing commas, control characters, missing commas
5. **Multi-provider architecture** — 5 providers (Ollama, Groq, OpenAI, Anthropic, Gemini) with clean abstraction and dynamic provider switching via Settings UI
6. **Strong test coverage** — 91 tests across 15 suites covering parser, validator, normalizer, quiz pipeline, knowledge extraction
7. **Error recovery with actionable messages** — ErrorBoundary, try/catch on all actions, user-friendly error messages pointing to Settings
8. **Structured debug system** — events tracked across pipeline with sensitive data redaction
9. **Client-side document extraction** — PDF/DOCX/TXT extracted in browser, avoids Vercel payload limits
10. **AI Provider Settings** — full settings UI with provider selection, API key management, model override, test-before-save, Ollama model browser
11. **Provider setup guidance** — new users prompted to configure AI provider on dashboard/upload
12. **Export/Import** — study packs can be exported as JSON and imported on any device
13. **Flashcard filtering** — difficulty filter dropdown with proper deck navigation
14. **Glossary enhancements** — difficulty badges, related terms display
15. **Structured summaries and study guides** — organized by importance level

---

## Current Weaknesses

1. **No storage tests** — save/load/delete/backward-compatibility untested
2. **Double retry/timeout layers** — orchestrator has its own retry+timeout AND services add another layer, making failure behavior complex
3. **Minor dead code** — `parseStudyPackResponse`, `clearProviderConfig`, `getLatestStudyPack` are exported but never imported
4. **Sidebar polling** — 2-second polling for provider status is wasteful

---

## Priority Roadmap (From Current State)

Only listing work that is missing or needs improvement. Completed milestones are skipped.

### Near-term (quality improvements)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 1 | Add storage tests (save/load/backward compat) | 0.1 | Easy |
| 2 | Clean up dead code (parseStudyPackResponse, clearProviderConfig, getLatestStudyPack) | — | Easy |
| 3 | Replace sidebar polling with event-driven update | — | Easy |
| 4 | Advanced quiz: scenario questions, concept coverage | 3.2 | Medium |

### Medium-term (new capabilities)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 5 | Formula extraction + Formula Sheet tab | 6.1 | Medium |
| 6 | Exam preparation view | 6.3 | Medium |
| 7 | AI output quality evaluation | 4.1 | Hard |
| 8 | Mind map visualization | 6.2 | Hard |
| 9 | Spaced repetition for flashcards | 3.1 | Medium |

### Long-term (platform features)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 10 | AI Tutor (chat interface) | 7.1 | Hard |
| 11 | Progress tracking | 8.1 | Hard |
| 12 | Adaptive learning | 8.3 | Hard |
| 13 | Background processing | 5.1 | Medium |
| 14 | AI caching (document hashing) | 5.2 | Medium |

---

## Summary

Phases 0–3 are substantially complete. All features (flashcards, glossary, summary, study guide) auto-populate from knowledge with "Quick" buttons and support AI regeneration. Client-side document extraction avoids Vercel payload limits. Export/Import enables data backup. AI Provider Settings UI is complete with test-before-save. App is deployed to Vercel. 91 tests pass across 15 suites. The highest-impact next steps are storage tests, dead code cleanup, and moving into Phase 4+ (formula extraction, exam prep, AI quality evaluation).
