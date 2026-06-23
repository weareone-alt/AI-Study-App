# PDF Intelligence Skill Specification

This is a **capability specification** — what the AI can identify inside study materials.  
It is NOT an implementation checklist. Features consume these capabilities gradually.

Do NOT build all of these features immediately.  
Do NOT create multiple extraction calls.  
Do NOT redesign the pipeline.

---

## 1. Document Information

Recognize:
- filename
- file type
- page count
- language
- subject
- topic
- keywords
- author
- creation date
- modification date
- PDF metadata
- document properties
- PDF version

---

## 2. Document Type Classification

Recognize the type of document:
- textbook
- lecture notes
- reviewer
- research paper
- worksheet
- assignment
- exam
- exam paper
- quiz
- lab manual
- laboratory manual
- presentation slides
- article
- handout
- report
- study guide
- study material

---

## 3. Document Structure

Understand:
- title
- chapters
- sections
- subsections
- headings
- subheadings
- introduction
- conclusion
- appendix
- references
- bibliography
- index

Understand hierarchy:
```
Chapter → Section → Topic → Subtopic
```

---

## 4. Text Content

Recognize:
- paragraphs
- sentences
- bullet points
- numbered lists
- explanations
- examples
- notes
- summaries
- quotations
- citations
- footnotes
- captions
- side notes

---

## 5. Formatting Signals

Recognize:
- bold text
- italic text
- underlined text
- highlighted text
- font size changes
- colored text
- text boxes
- warning boxes
- definition boxes
- callouts

Infer possible meaning:
- Bold → important concept
- Highlight → likely exam material
- Definition box → glossary candidate
- Warning → possible common mistake
- Key terms → vocabulary candidates

---

## 6. Terms & Definitions

Extract:
- technical vocabulary
- domain-specific terms
- keywords
- abbreviations
- acronyms
- definitions
- explanations
- terminology relationships

Used for: glossary, flashcards, quizzes

---

## 7. Concepts & Ideas

Identify:
- major concepts
- minor concepts
- theories
- models
- frameworks
- principles
- laws
- rules
- classifications
- categories

For each concept understand:
- explanation
- importance
- difficulty
- related concepts
- prerequisites

Learning classification:
- Importance: critical / important / supporting
- Difficulty: basic / intermediate / advanced
- Learning type: memorize / understand / apply / calculate

---

## 8. Relationships

Recognize:
- cause and effect (A causes B)
- comparison (A vs B)
- classification (Category → Type → Example)
- similarities
- differences
- dependency (A requires B)
- sequence (A → B → C)
- hierarchy
- connections between concepts (Concept → Definition → Example → Application)

---

## 9. Processes & Procedures

Extract:
- workflows
- methods
- algorithms
- cycles
- procedures
- systems
- stages

Understand: Input → Process → Output

---

## 10. Examples & Applications

Identify:
- examples
- scenarios
- case studies
- demonstrations
- real-world applications
- real-world usage

Connect: Concept → Example

---

## 11. People & References

People:
- researchers
- authors
- scientists
- historical figures
- organizations

Understand:
- contribution
- discovery
- theory
- importance

References:
- books
- papers
- journals
- citations
- sources

---

## 12. Questions & Exercises

Recognize:
- review questions
- practice questions
- discussion prompts
- exercises
- activities
- problems
- teacher questions

---

## 13. Answers & Solutions

Recognize:
- answer keys
- solutions
- explanations
- reasoning steps

---

## 14. Common Mistakes

Identify:
- misconceptions
- confusing concepts
- similar concepts
- exceptions
- incorrect assumptions
- frequently misunderstood ideas

Used for: better quizzes, better flashcards, AI tutoring

---

## 15. Important Learning Signals

Recognize:
- key points
- remember sections
- exam tips
- warnings
- objectives
- conclusions
- teacher notes

---

## 16. Mathematical Content

Recognize:
- formulas
- equations
- variables
- constants
- symbols
- calculations
- theorems
- proofs

Understand: formula meaning, variables, usage, examples

Store: Formula → Meaning → Variables → Application

---

## 17. Science Content

Recognize:
- theories
- laws
- experiments
- hypotheses
- variables
- observations
- results
- conclusions

---

## 18. Visual Content

Images:
- meaning, labels, captions

Tables:
- rows, columns, headers, relationships, comparisons

Graphs:
- axes, values, trends, patterns

Diagrams:
- components, labels, connections

Flowcharts:
- steps, decisions, outcomes

Figures:
- explanations, importance

---

## 19. Timeline Information

Recognize:
- dates
- events
- historical order
- chronology
- chronological relationships
- before/after relationships

---

## 20. Location Information

Recognize:
- countries
- cities
- regions
- geographic relationships

---

## 21. Data Information

Extract:
- numbers
- measurements
- percentages
- statistics
- datasets
- trends
- patterns

---

## 22. Research Paper Information

Recognize:
- abstract
- research question
- hypothesis
- methodology
- participants
- materials
- results
- discussion
- limitations
- future research

---

## 23. Technical Content

Recognize:
- code blocks
- programming languages
- algorithms
- functions
- variables
- syntax
- commands
- software architecture
- technical explanations

---

## 24. PDF Technical Signals

Recognize:
- scanned pages
- OCR text
- image-only pages
- embedded images
- annotations
- highlights
- comments
- reading order
- multiple columns

---

## 25. Learning Intelligence

For extracted information understand:
- Importance: critical / important / supporting
- Difficulty: basic / intermediate / advanced
- Learning method: memorize / understand / apply / calculate
- Study priority: high / medium / low
- Prerequisites: what must be learned first

---

## 26. Knowledge Graph Understanding

The AI should understand connections:

```
Concept → Definition → Example → Related Concept → Common Mistake → Quiz Question → Flashcard
```

---

## 27. Adaptive Learning Skill

Understand:
- weak areas
- strong areas
- repeated mistakes
- recommended review order
- personalized learning path

---

## 28. Exam Preparation Skill

Recognize:
- likely exam topics
- repeated concepts
- important definitions
- high-value concepts
- teacher emphasis

---

## 29. Summary Intelligence Skill

Understand:
- main ideas
- supporting details
- unnecessary information
- important conclusions

---

## 30. Chunking & Memory Skill

Organize information into:
- learning units
- smaller topics
- connected lessons
- review sections

---

## 31. AI Tutor Context Skill

Allow future AI tutor to answer:
- "Explain this"
- "Compare these concepts"
- "Give an example"
- "Why is this important?"
- "How does this connect?"

Using the document knowledge.

---

## How Features Use This Skill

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
| AI Tutor | all available knowledge |
| Adaptive Learning | difficulty, prerequisites, learning type |
| Formula Sheet | formulas, equations, variables |
| Timeline | dates, events, sequence |
| Practice Problems | questions, exercises, processes |

---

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

---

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
- ExtractedData
- ExtractedResearchPaper
- ExtractedCode

---

## Final Rule

This document defines AI capability. It does NOT mean every category must be extracted immediately.

```
PDF → Understanding Layer → Stored Knowledge → Different AI Features
```

Features should consume only the information they need.  
Unused categories should be ignored gracefully.  
Build implementations gradually through separate milestones.
