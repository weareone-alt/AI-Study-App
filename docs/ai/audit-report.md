# Project Roadmap Audit Report

## Current Architecture Map

```
Upload (file-uploader.tsx)
    ↓
File Validation (upload/actions.ts — type, size, extension)
    ↓
Text Extraction (document-processor.ts → process-pdf/docx/text)
    ↓
Knowledge Extraction (knowledge-extractor.ts → knowledge-prompt.ts)
    ↓
Validation + Normalization (knowledge-extractor.ts → validateKnowledge)
    ↓
Storage (study-pack-storage.ts → localStorage)
    ↓
UI Consumption
    ├── Study View → Summary / Study Guide / Glossary / Concepts (generate on demand, knowledge-enriched)
    ├── Study View → Flashcards (generate on demand with AI, knowledge-enriched prompts)
    ├── Study View → Quiz (on-demand AI generation, knowledge-enriched context)
    ├── Arena View → all features available side-by-side with document
    └── Library → file picker for Study/Arena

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

**Status: 🟡 Partially Implemented**

**What exists:**
- 4 test files in `tests/`: `parser.test.ts`, `validator.test.ts`, `normalizer.test.ts`, `quiz-service.test.ts`
- Test command exists: `npx tsx --test tests/**/*.test.ts`
- Uses `node:test` + `node:assert` (no external test framework)
- 64 tests total across 11 suites
- Parser tests: 12 tests covering response cleaner + JSON parser + study pack parser + quiz parser
- Validator tests: 20 tests covering quiz validation (MC, TF, short answer, type aliases, answer resolution, numeric/letter fallback) + study pack validation
- Normalizer tests: 12 tests covering quiz normalization + study pack normalization
- Quiz service pipeline tests: 12 tests simulating validate → normalize → filter → slice pipeline with mocked data

**Missing:**
- Knowledge extraction tests — no tests for `knowledge-extractor.ts`, `knowledge-prompt.ts`, or `validateKnowledge()`
- Storage tests — no tests for `study-pack-storage.ts` (save/load/delete/old-format compatibility)
- Document processing tests — no tests for `process-pdf.ts`, `process-docx.ts`, `process-text.ts`
- Upload action tests — no tests for file validation in `upload/actions.ts`
- AI service mocking — quiz-service.test.ts simulates the pipeline but never mocks the orchestrator; section-service.ts has zero tests
- Edge cases — no tests for empty files, corrupted PDFs, oversized inputs, truncated AI responses with knowledge extraction

**Risk:** Low — adding tests doesn't change existing code.

**Recommendation:** Improve — the foundation exists, but knowledge extraction and storage are untested.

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

**Status: 🟡 Partially Implemented**

**What exists:**
- `ErrorBoundary` component with error ID, retry button, return home, dev-mode stack trace, structured logging
- `error.tsx` Next.js error boundary for dashboard
- Upload pipeline shows error message + retry button when extraction fails
- AI services use `withRetry(1)` wrapping all AI calls with fallback data
- Knowledge extraction retries with `emptyKnowledge()` fallback — upload succeeds even if extraction fails
- Quiz/section generation return `ServiceResult` with error messages, UI shows error + regenerate option
- Storage operations wrapped in try/catch with silent failure

**Missing:**
- No retry on upload file processing failure (only on knowledge extraction)
- No "improved prompt" retry strategy — just retries the same prompt
- Incomplete error messages: some errors show generic "Failed to generate" without actionable context
- No detection of corrupted/incomplete study packs in storage

**Risk:** Low.

**Recommendation:** Improve — error recovery works for common paths but edge cases are unprotected.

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

**Status: 🟡 Partially Implemented**

**What exists:**
- `ImportanceLevel`: critical / important / supporting — on concepts, terms, people
- `DifficultyLevel`: basic / intermediate / advanced — on concepts, terms
- `LearningType`: memorize / understand / apply / calculate — on concepts
- `prerequisites` and `relatedConcepts` on ExtractedConcept
- Concepts Tab groups by importance level with color-coded badges

**Missing:**
- No quality scoring of extracted knowledge
- No document type classification
- No keyword extraction as a separate field
- Extraction prompt doesn't emphasize importance/difficulty strongly — AI often defaults everything to "important" / "intermediate"

**Risk:** Low — prompt changes only.

**Recommendation:** Improve — better prompts for importance/difficulty classification, add document type to metadata.

---

## PHASE 2 — AI GENERATION ENGINE

---

### Milestone 2.1 — Generator Architecture

**Status: 🟡 Partially Implemented**

**What exists:**
- `section-service.ts` — 4 generators: summary, flashcards, study guide, glossary
- `quiz-service.ts` — quiz generator
- Each accepts optional `DocumentKnowledge`
- Each uses the validate → normalize pipeline

**Missing:**
- No shared generator base class or pattern — each function repeats the same orchestrator → parse → validate → normalize pipeline
- Flashcard generator doesn't consume knowledge for auto-population

**Risk:** Medium — refactoring the services could introduce bugs.

**Recommendation:** Improve incrementally — don't refactor directory structure, but make flashcards consume knowledge.

---

### Milestone 2.2 — Replace Direct PDF Generation

**Status: ✅ Complete**

**What exists:**
- Upload flow: PDF → Text → Knowledge (one AI call) → stored
- Features consume knowledge from storage, not from re-reading PDF
- Glossary, Study Guide, Summary auto-populate from knowledge (zero AI calls)
- Quiz enriches context with knowledge concepts/terms
- "Regenerate with AI" available as optional enhancement

**Missing:** Flashcard tab doesn't auto-populate from knowledge.

**Risk:** None.

**Recommendation:** Leave as is (fix flashcards in Milestone 3.1).

---

## PHASE 3 — STUDENT FEATURE UPGRADES

---

### Milestone 3.1 — Quizlet-Level Flashcards

**Status: 🟡 Partially Implemented**

**What exists:**
- `flashcard-tab.tsx` — flip animation, keyboard navigation, shuffle, progress bar
- `Flashcard` type has: `term`, `definition`, `category?`, `difficulty?`, `example?`, `commonMistake?`
- Flashcard prompt in `section-prompts.ts` creates cards with two-step scan approach
- Generate/Regenerate buttons with AI generation
- Difficulty and category badges displayed on cards
- Expandable example and common mistake details per card
- Deck tracking for restart functionality
- Keyboard shortcut guards for button/input focus

**Missing:**
- No spaced repetition or mastery tracking
- No difficulty filtering
- No category grouping/filtering UI
- No auto-populate from knowledge (uses AI generation only)

**Risk:** Low.

**Recommendation:** Improve — add difficulty filtering and consider auto-populate from knowledge.terms for instant cards.

---

### Milestone 3.2 — Advanced Quiz System

**Status: 🟡 Partially Implemented**

**What exists:**
- 5 question types: multiple choice, true/false, short answer, fill in blank, essay
- Difficulty: easy / medium / hard / expert
- Question count: 5 / 10 / 20
- Quiz modes: practice (feedback after each) / exam (results at end)
- Full quiz setup UI
- Answer validation, retry wrong answers, score percentage, incorrect answer review
- Quiz context enriched with knowledge concepts and terms

**Missing:**
- No scenario/application questions
- No concept coverage tracking
- No question bank concept

**Risk:** Low — prompt improvements only.

**Recommendation:** Improve — enhance quiz prompt to use more knowledge categories.

---

### Milestone 3.3 — Intelligent Glossary

**Status: 🟡 Partially Implemented**

**What exists:**
- Auto-populates from `knowledge.terms`
- Search/filter functionality
- "Regenerate with AI" button
- Alphabetical sorting

**Missing:**
- No examples, related concepts, or difficulty shown per term
- No grouping by category or difficulty

**Risk:** Low — UI changes only.

**Recommendation:** Improve — show difficulty badge and related terms from existing knowledge data.

---

### Milestone 3.4 — Learning Summary System

**Status: 🟡 Partially Implemented**

**What exists:**
- Auto-generates from `knowledgeToSummary()` using concepts, people, relationships
- "Regenerate with AI" button
- Two-step scan prompt

**Missing:**
- No distinction between main ideas vs. supporting details
- No exam-focused highlighting
- `knowledgeToSummary()` is basic — concatenates concept explanations

**Risk:** Low.

**Recommendation:** Improve — use importance levels to structure summary.

---

### Milestone 3.5 — Advanced Study Guide

**Status: 🟡 Partially Implemented**

**What exists:**
- Auto-generates from `knowledgeToSections()` using concepts, examples, common mistakes, prerequisites
- "Regenerate with AI" button

**Missing:**
- No review questions per section
- No importance/difficulty indicators

**Risk:** Low.

**Recommendation:** Improve — minor enhancements to existing auto-population.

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

### Milestone 10.4-10.8 — Export, Cost Protection, Sharing, Privacy, Bug Testing

**Status: ❌ Not Implemented**

These are future milestones.

---

## Current Strengths

1. **Knowledge extraction pipeline is solid** — single AI call during upload, chunking for large docs, validation, deduplication, provider-aware limits
2. **Auto-population pattern works** — glossary, summary, study guide all populate instantly from knowledge without AI calls
3. **Quiz system is comprehensive** — 5 question types, difficulty control, practice/exam modes, answer validation with fallback resolution
4. **Parser/cleaner is resilient** — handles markdown fences, truncated JSON, trailing commas, control characters, missing commas
5. **Multi-provider architecture** — 5 providers (Ollama, Groq, OpenAI, Anthropic, Gemini) with clean abstraction and dynamic provider switching via Settings UI
6. **Test foundation exists** — 64 tests covering parser, validator, normalizer, quiz pipeline
7. **Error boundary system** — ErrorBoundary component with error IDs, structured logging, retry
8. **Structured debug system** — events tracked across pipeline with sensitive data redaction
9. **Flashcards consume knowledge** — Generate/Regenerate buttons, difficulty/category badges, expandable example + commonMistake details
10. **AI Provider Settings** — full settings UI with provider selection, API key management, model override, test-before-save, Ollama model browser
11. **Provider setup guidance** — new users prompted to configure AI provider on dashboard/upload
12. **Quiz prompts use full knowledge** — relationships, processes, and common mistakes now included in quiz context

---

## Current Weaknesses

1. **No knowledge extraction tests** — the most critical pipeline has zero automated tests
2. **No storage tests** — save/load/delete/backward-compatibility untested
3. **Double retry/timeout layers** — orchestrator has its own retry+timeout AND services add another layer, making failure behavior complex
4. **localStorage fragility** — no export, no backup, clearing browser data destroys everything
5. **Importance/difficulty defaults too uniform** — AI often defaults everything to "important" / "intermediate"

---

## Priority Roadmap (From Current State)

Only listing work that is missing or needs improvement. Completed milestones are skipped.

### Immediate (before new features)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 1 | Add knowledge extraction tests | 0.1 | Medium |
| 2 | Add storage tests (save/load/backward compat) | 0.1 | Easy |
| 3 | Improve extraction prompts for better importance/difficulty | 1.4 | Easy |
| 4 | Export/import study packs (JSON backup) | 10.4 | Medium |

### Near-term (quality improvements)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 5 | Glossary UI: show difficulty + related terms | 3.3 | Easy |
| 6 | Summary: structure by importance level | 3.4 | Easy |
| 7 | Flashcard difficulty filtering + auto-populate from knowledge | 3.1 | Easy |
| 8 | Better error messages with actionable context | 0.3 | Medium |

### Medium-term (new capabilities)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 11 | Formula extraction + Formula Sheet tab | 6.1 | Medium |
| 12 | Exam preparation view | 6.3 | Medium |
| 13 | AI output quality evaluation | 4.1 | Hard |
| 14 | Mind map visualization | 6.2 | Hard |

### Long-term (platform features)

| Priority | Task | Milestone | Complexity |
|----------|------|-----------|------------|
| 15 | AI Tutor (chat interface) | 7.1 | Hard |
| 16 | Progress tracking | 8.1 | Hard |
| 17 | Adaptive learning | 8.3 | Hard |
| 18 | Background processing | 5.1 | Medium |
| 19 | AI caching (document hashing) | 5.2 | Medium |

---

## Summary

Phase 0 and Phase 1 are done. Flashcards now have Generate/Regenerate with knowledge integration. Quiz prompts use full knowledge context. AI Provider Settings UI is complete with test-before-save. App is deployed to Vercel. 64 tests pass. The highest-impact next steps are adding knowledge extraction + storage tests and implementing export/import for data backup.
