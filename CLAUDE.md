# AI Study App — Project Rules

## Project Identity

AI Study App — a free AI-powered study tool for students.

NOT a SaaS application. No user accounts, no login, no payments.

Personal/school study application for the developer and friends.

---

## CORE RULE (MOST IMPORTANT)

The system follows this pipeline:

```
Upload → Extraction → Knowledge → AI Generation → Validation → Normalization → UI
```

You MUST NEVER bypass this pipeline.

---

## PART 1 — CODE STRUCTURE RULES

### Rule 1 — File Placement Discipline

Every new file MUST be placed correctly in the architecture.

Allowed structure:

```
src/lib/ai/
  knowledge/       — extraction types, prompts, pipeline
  providers/        — AI provider implementations
  orchestrator/     — request routing, retry, timeout
  parser/           — JSON parsing, response cleaning
  validation/       — structural validators
  normalize/        — deduplication, trimming, sorting
  safety/           — retry, timeout, fallback
  services/         — generation services

src/prompts/        — all AI prompt builders
src/features/       — UI feature components (study, upload, arena)
src/components/     — shared UI components
src/lib/            — utilities, storage, document processing
src/app/            — Next.js pages and server actions
```

If you are unsure where a file belongs: STOP and ask before creating it.

### Rule 2 — No Duplicate Logic

Do NOT duplicate logic across files. If something already exists: reuse it, do not rewrite it.

### Rule 3 — AI Logic Centralization

ALL AI logic MUST live ONLY in: prompts/, generators/, evaluators/, validators/, normalizers/, services/.

NEVER put AI logic inside UI components. UI should ONLY display results.

### Rule 4 — Feature Isolation

Each feature (flashcards, quiz, summary, glossary, study guide) MUST:
- consume AI outputs only
- NOT contain AI logic
- NOT generate raw AI calls directly
- remain simple and UI-focused

### Rule 5 — Refactor Before Adding

If code is messy: refactor FIRST, then add new logic. Do NOT patch messy architecture.

### Rule 6 — Ask Before Structural Changes

If a change affects folder structure, AI pipeline, data flow, or shared services: STOP and ask for approval before continuing.

### Rule 7 — Maintain Architecture Map

```
Upload → Extraction → Knowledge Layer → AI Generation → Validation → Normalization → UI Features
```

No shortcuts. No bypassing steps.

---

## PART 2 — AI SYSTEM RULES

### AI Quality Principle

AI output is NEVER trusted directly. All AI results must pass: validator → normalizer → (evaluator if exists).

### AI Behavior Rules

AI must:
- use DocumentKnowledge when available
- avoid raw text copying
- prioritize understanding over extraction
- generate educational content, not raw summaries

### Data Flow Rule

```
Document → Knowledge → AI Generator → Validator → Normalizer → Feature
```

---

## PART 3 — FEATURE RESPONSIBILITY RULES

### Flashcards
Uses: terms, concepts, examples, mistakes.
Must NOT: directly parse PDF, directly use raw AI text.

### Quiz
Uses: concepts, relationships, processes, mistakes.
Must test: understanding, reasoning, application.

### Summary / Glossary / Study Guide
Must: use knowledge layer, not duplicate logic, stay clean and presentation-only.

---

## PART 4 — DEVELOPMENT SAFETY RULES

### Stability First

Do NOT break working features. Do NOT rewrite entire system unless required.

Prefer: incremental improvements, safe refactors, isolated changes.

### No Architecture Drift

If something does not fit structure: refactor into structure, NOT create new random patterns.

### Debug Responsibility

If something breaks: identify layer first (upload / knowledge / AI / UI). Do NOT randomly patch UI.

### Before Making Changes

1. Analyze the request
2. Explain your understanding
3. Create an implementation plan
4. List files that will be created or modified
5. Explain possible risks
6. Wait for approval

Do not start coding without approval unless told to go ahead.

### After Implementation

Provide:
1. Summary of changes
2. Files modified
3. Testing performed
4. Possible improvements
5. Next recommended step

---

## Technology Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS v4
- shadcn/ui (base-nova)
- Multi-provider AI: Ollama (local), Groq, OpenAI, Anthropic, Gemini
- pdf-parse (direct lib import for Turbopack compatibility)
- localStorage for data persistence
- node:test + node:assert for testing

---

## Security Rules

- Never expose API keys to the client. All AI calls must remain server-side.
- Do not expose: API errors, provider errors, stack traces.
- Never log: source documents, extracted text, prompts, raw AI responses, API keys, environment variables.
- .env.local is gitignored, no API keys in source code.

---

## AI Hallucination Prevention

AI-generated content must be validated. Never trust raw AI output.

```
Source Material → AI Generation → Validation → Final Result
```

Validation must check:
- Is information supported by the source material?
- Did AI invent information not in the document?
- Is the answer factually correct?

---

## AI Provider Reliability

Do not depend on one provider. Support failure handling:

```
Try primary provider → Failure → Retry → Fallback error message
```

Handle: rate limits, unavailable models, timeouts, API errors.

---

## Dependency Safety

Before adding dependencies, check:
- Is it necessary?
- Is it actively maintained?
- Does it introduce security risks?
- Does existing code already solve this?

Avoid unnecessary packages.

---

## Git Safety

Before major changes (architecture, provider, large refactors), create a commit:
```
git commit -m "checkpoint before [change description]"
```

Never make large experiments without a recovery point.

---

## Documentation Separation

- `CLAUDE.md` = rules for AI coding assistants (this file)
- `docs/ai/` = project execution docs (max ~8 files)
- `docs/recovery.md` = setup and recovery guide
- Obsidian vault (external) = developer knowledge, decisions, experiments

Never put personal notes, experiments, or journals in the repo.
Never put source code or configs in Obsidian.

---

## Device Requirements

Must work on: Windows, Mac, iPhone, iPad, Android phones, tablets.
Mobile-first design, responsive layouts, touch-friendly interface.

---

## Project Documents

Read these before major work:

1. Vision — `docs/ai/vision.md`
2. Skill Spec — `docs/ai/pdf-intelligence-skill.md`
3. Roadmap — `docs/ai/roadmap.md`
4. Milestones — `docs/ai/milestones.md`
5. Protocol — `docs/ai/milestone-protocol.md`
6. Audit — `docs/ai/audit-report.md`
7. Recovery — `docs/recovery.md`

---

## Final Goal

Maintain a system that is: clean, modular, predictable, AI-consistent, easy to debug, scalable for future features.

This is NOT a prototype. This is a structured AI learning system.

Work feature by feature. Plan first. Build second. Test third. Improve fourth.
