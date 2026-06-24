# AI Study App

A free AI-powered study tool that transforms documents into interactive learning materials. Upload a PDF, DOCX, or text file, and the AI extracts knowledge to generate flashcards, quizzes, summaries, glossaries, study guides, and concept maps.

No accounts. No login. No payments. Just study.

## Features

- **Document Upload** — PDF, DOCX, and text file support with automatic knowledge extraction
- **Flashcards** — AI-generated cards with difficulty levels, categories, examples, and common mistakes
- **Quiz** — Multiple choice, true/false, short answer, fill-in-the-blank, and essay with configurable difficulty
- **Summary** — AI-generated document summaries
- **Glossary** — Key terms and definitions extracted from your materials
- **Study Guide** — Structured study sections with key points
- **Concept Map** — Visual concept relationships, prerequisites, and common mistakes
- **Arena Mode** — Side-by-side document view with study tools
- **AI Provider Settings** — Choose your AI provider with test-before-save

## AI Providers

| Provider | Type | Cost | Setup |
|----------|------|------|-------|
| **Ollama** | Local | Free | [ollama.com](https://ollama.com) |
| **Groq** | Cloud | Free tier | [console.groq.com/keys](https://console.groq.com/keys) |
| **Google Gemini** | Cloud | Free tier | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| **OpenAI** | Cloud | Paid | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **Anthropic** | Cloud | Paid | [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys) |

Configure your provider in **Settings > AI Settings** inside the app, or via `.env.local`.

## Quick Start

```bash
git clone https://github.com/weareone-alt/AI-Study-App.git
cd AI-Study-App
npm install
```

Create `.env.local` in the project root:

```env
# Pick a provider (ollama, groq, gemini, openai, anthropic)
AI_PROVIDER=groq

# Add the API key for your chosen provider
GROQ_API_KEY=your_key_here
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Using Ollama (Local AI)

```bash
# Install from https://ollama.com, then pull a model:
ollama pull qwen2.5:7b    # 6GB+ VRAM — fast
ollama pull phi4:14b       # 12GB+ VRAM — better quality
ollama pull qwen2.5:32b   # 24GB+ VRAM — best local quality
```

Set in `.env.local`:
```env
AI_PROVIDER=ollama
AI_MODEL=qwen2.5:7b
```

Or configure in the app's Settings page — no `.env.local` needed.

## Data Storage

All data is stored in your browser's localStorage. Nothing is sent to a server or database. Clearing your browser data removes all study packs.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **AI:** Multi-provider (Ollama, Groq, OpenAI, Anthropic, Gemini)
- **Storage:** Browser localStorage
- **Testing:** node:test + tsx

## Development

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm test` | Run tests |
| `npm run lint` | Lint code |
| `npm run format` | Format code |

## Project Structure

```
src/
  app/            — Next.js pages and server actions
  components/     — Shared UI components
  features/       — Feature modules (study, upload, arena)
  hooks/          — Custom React hooks
  lib/
    ai/           — AI pipeline (providers, orchestrator, validation, normalization)
    storage/      — localStorage persistence
    document/     — Document text extraction
  prompts/        — AI prompt builders
tests/            — Test files
docs/             — Project documentation
```

## License

MIT
