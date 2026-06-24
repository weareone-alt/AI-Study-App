# Project Recovery Guide

## Prerequisites

- Node.js 20+
- npm
- Git

## Setup from scratch

```bash
git clone https://github.com/weareone-alt/AI-Study-App.git
cd AI-Study-App
npm install
```

## Environment variables

Create `.env.local` in project root:

```
# Choose one provider
AI_PROVIDER=groq

# Groq (free at https://console.groq.com/keys)
GROQ_API_KEY=your_key_here

# Or Ollama (local, no key needed)
# AI_PROVIDER=ollama
# AI_MODEL=phi4:14b

# Or Gemini (free at https://aistudio.google.com/apikey)
# AI_PROVIDER=gemini
# GEMINI_API_KEY=your_key_here

# Or OpenAI
# AI_PROVIDER=openai
# OPENAI_API_KEY=your_key_here

# Or Anthropic
# AI_PROVIDER=anthropic
# ANTHROPIC_API_KEY=your_key_here
```

## Run development server

```bash
npm run dev
```

Open http://localhost:3000

## Run tests

```bash
npm test
```

## Production build

```bash
npm run build
npm start
```

## If Ollama (local AI)

```bash
# Install Ollama from https://ollama.com
ollama pull phi4:14b
```

Set in `.env.local`:
```
AI_PROVIDER=ollama
AI_MODEL=phi4:14b
```

## Common issues

**Build fails:** Delete `.next/` folder and rebuild
```bash
rm -rf .next
npm run build
```

**AI not responding:** Check provider is running
- Groq: verify API key at https://console.groq.com
- Ollama: verify with `ollama list`

**Module errors:** Reinstall dependencies
```bash
rm -rf node_modules
npm install
```

## Data location

All user data is in browser localStorage under:
- `ai-study-app:study-packs`
- `ai-study-app:quiz-config`

No server database. Clearing browser data removes all study packs.
