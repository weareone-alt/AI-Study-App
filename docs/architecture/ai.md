# AI Architecture

## Principles

- AI logic is separate from UI code
- Prompts are stored in `prompts/` as templates
- AI service configuration is in `lib/` or `features/`
- All AI calls go through a service layer

## Planned AI Features

| Feature        | Input                        | Output                                 |
| -------------- | ---------------------------- | -------------------------------------- |
| Summary        | Extracted text               | Condensed summary                      |
| Flashcards     | Extracted text               | Array of term/definition               |
| Quiz           | Extracted text + quiz config | Questions with answers (typed, scored) |
| Study Guide    | Extracted text               | Structured review content              |
| Glossary       | Extracted text               | Key terms + definitions                |
| AI Explanation | User question + text         | Contextual explanation                 |

## Quiz Generation Architecture

Quiz generation uses a two-layer design:

```
Quiz Config (UI/feature layer)     AI Generation (service layer)
─────────────────────────────      ────────────────────────────
Question count                     Prompt construction
Difficulty level                   Response parsing
Question types                     Answer validation
Quiz mode                          Explanation generation
Selected topics
```

The config layer captures user selections and passes a structured config object to the AI service. The AI layer constructs prompts, calls the provider, and parses responses. Neither layer knows the internals of the other.

## Provider

AI provider TBD. API key configured via environment variables (see `.env.example`).
