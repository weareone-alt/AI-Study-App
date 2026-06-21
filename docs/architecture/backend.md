# Backend Architecture

## Approach

Next.js API routes and server actions handle backend logic. No separate backend server.

## Layers

```
API Routes / Server Actions
    ↓
Service Layer (business logic)
    ↓
AI Processing (prompt execution, response parsing)
```

## File Processing Pipeline

1. File received via upload
2. Text extraction (PDF, DOCX, PPTX parsing)
3. Content chunking and preparation
4. Passed to AI service for generation

## Data

No database. All processing is stateless — upload, process, return results. Future milestones may add local storage for saving generated study packs.
