# AI Study App

A free AI-powered study tool for students. Upload your learning materials and generate summaries, flashcards, quizzes, study guides, and more.

## Getting Started

### Prerequisites

- Node.js 18.17+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command                | Description              |
| ---------------------- | ------------------------ |
| `npm run dev`          | Start development server |
| `npm run build`        | Production build         |
| `npm run start`        | Start production server  |
| `npm run lint`         | Run ESLint               |
| `npm run format`       | Format with Prettier     |
| `npm run format:check` | Check formatting         |

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Code Quality:** ESLint, Prettier

## Project Structure

```
src/
  app/          → Next.js App Router pages and layouts
  components/   → Reusable UI components
  features/     → Feature-specific modules
  hooks/        → Custom React hooks
  lib/          → Shared utilities and configuration
  types/        → TypeScript type definitions
  utils/        → Helper functions
tests/          → Test files
docs/           → Project documentation
prompts/        → AI prompt templates
assets/         → Static assets (icons, images)
```
