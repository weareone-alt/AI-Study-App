# Features

## Core Features

### File Upload

- Drag-and-drop or file picker
- Supported formats: PDF, DOCX, PPTX, TXT, Markdown, images
- File size and type validation

### AI Study Generation

- **Summaries** — condensed overview of the material
- **Flashcards** — key terms and concepts in flip-card format
- **Quizzes** — configurable quiz generation (see Quiz System below)
- **Study Guides** — structured review material
- **Glossaries** — key term definitions
- **AI Explanations** — on-demand explanations of concepts

### Quiz System

Configurable quiz generation from uploaded material.

**Question count:**

- 5, 10, 15, 20, or custom

**Difficulty levels:**

- Easy — basic recall and recognition
- Medium — understanding and application
- Hard — analysis and synthesis
- Expert — evaluation and edge cases

**Question types:**

- Multiple choice
- True/False
- Short answer
- Fill in the blank

**Quiz modes:**

- Quick Review — fast-paced, no timer pressure, immediate feedback
- Study Mode — hints available, explanations shown after each question
- Exam Mode — timed, no hints, results shown at the end

**Topic selection:**

- Student selects specific topics from the uploaded material

**Results:**

- Score (correct / total, percentage)
- Per-question explanations (why the correct answer is correct)
- Mistake breakdown (which questions were wrong and why)
- Weak area identification (topics needing more review)
- Recommended review (suggested topics or materials to revisit)

**Architecture note:** Quiz configuration (user choices) is separate from AI generation logic (prompt construction and response parsing). The config defines _what_ to generate; the AI layer defines _how_.

### Study Experience

- Flashcard viewer with flip, navigate, and shuffle
- Quiz interface with setup, question display, and results
- Summary and study guide reader
- Glossary browser

## Future Considerations

- AI Tutor (conversational study help)
- Offline support via PWA
- Study progress tracking (local, no accounts)
