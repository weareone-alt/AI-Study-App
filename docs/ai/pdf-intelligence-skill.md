# PDF Intelligence Skill Specification

This is a **capability specification** — what the AI can identify inside study materials.  
It is NOT an implementation checklist. Features consume these capabilities gradually.

## Document Signals the AI Should Recognize

### Structure
- headings, subheadings, chapters, sections
- introduction, conclusion, appendix
- hierarchy and nesting levels

### Text Content
- paragraphs, sentences, bullet points
- definitions, explanations
- quotations, citations
- footnotes, captions, side notes

### Terms & Definitions
- technical vocabulary
- domain-specific terms
- key concepts with definitions
- abbreviations and acronyms

### Concepts & Ideas
- major theories, models, frameworks
- principles, laws, rules
- classifications, categories
- importance level (critical / important / supporting)
- difficulty level (basic / intermediate / advanced)
- learning type (memorize / understand / apply / calculate)

### Relationships
- cause and effect (A causes B)
- comparison (A vs B)
- classification (Category → Type → Example)
- dependency (A requires B)
- sequence (A then B then C)

### Processes & Procedures
- step-by-step workflows
- methods, algorithms, cycles
- input → process → output

### Examples & Applications
- concrete examples
- case studies, scenarios
- real-world applications

### People & References
- researchers, authors, historical figures
- contributions, theories attributed to people
- books, papers, citations

### Questions & Exercises
- review questions in the material
- practice problems
- discussion prompts

### Common Mistakes
- misconceptions students have
- confusing similar concepts
- exceptions to rules

### Mathematical Content
- formulas, equations
- variables, constants
- theorems, proofs

### Visual Content
- tables (columns, rows, relationships)
- diagrams (components, connections)
- graphs (axes, values, trends)
- flowcharts (steps, decisions)
- images with captions

### Learning Intelligence
- importance: critical / important / supporting
- difficulty: basic / intermediate / advanced
- learning type: memorize / understand / apply / calculate
- study priority: high / medium / low
- prerequisites: what must be learned first

## How Features Consume This Skill

### Current Features (using knowledge layer)

| Feature | Uses |
|---------|------|
| Glossary | terms, definitions |
| Study Guide | concepts, examples, common mistakes |
| Summary | concepts, relationships, people |
| Concepts Tab | concepts, relationships, examples, common mistakes, people |
| Quiz | concepts, terms, relationships (via enriched context) |

### Future Features (will use knowledge layer)

| Feature | Will Use |
|---------|----------|
| Flashcards | terms, definitions, concepts, examples, common mistakes |
| Mind Map | concepts, relationships, hierarchy |
| AI Tutor | all categories — conversational Q&A |
| Adaptive Learning | difficulty, prerequisites, learning type |
| Formula Sheet | formulas, equations, variables |
| Timeline | dates, events, sequence |
| Practice Problems | questions, exercises, processes |

## Architecture

```
PDF → Text Extraction → Knowledge Extraction (one AI call) → DocumentKnowledge
                                                                    ↓
                                                    ┌───────────────┼───────────────┐
                                                    ↓               ↓               ↓
                                                Glossary      Study Guide      Concepts
                                                (instant)      (instant)       (instant)
                                                    
                                                Quiz          Flashcards       Future...
                                              (on-demand)    (on-demand)     (on-demand)
```

The knowledge layer extracts ONCE during upload.  
All features read from the stored knowledge — no re-extraction needed.  
Features only use the categories relevant to them.  
Empty categories are ignored gracefully.

## Types Reference

See `src/lib/ai/knowledge/knowledge-types.ts` for the TypeScript interfaces.

Current extraction categories:
- DocumentMetadata
- DocumentHeading
- ExtractedTerm
- ExtractedConcept
- ExtractedRelationship
- ExtractedProcess
- ExtractedExample
- ExtractedPerson
- ExtractedQuestion
- CommonMistake

Future categories (not yet in types — add when implementing):
- ExtractedFormula
- ExtractedTable
- ExtractedDiagram
- ExtractedTimeline
- ExtractedLocation
