"use client";

import { ArrowLeft, ArrowRight, RotateCcw, Shuffle, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { GenerationProgress } from "@/components/generation-progress";
import type { Flashcard } from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { generateFlashcardsAction } from "@/app/(app)/study/section-actions";
import { emitUsageChanged } from "@/lib/usage-event";

interface FlashcardTabProps {
  flashcards: Flashcard[];
  sourceText: string;
  knowledge?: DocumentKnowledge;
  onGenerated: (flashcards: Flashcard[]) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled;
}

export function FlashcardTab({
  flashcards,
  sourceText,
  knowledge,
  onGenerated,
}: FlashcardTabProps) {
  const [deck, setDeck] = useState(flashcards);
  const [originalDeck, setOriginalDeck] = useState(flashcards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string>();
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  const prevFlashcardsRef = useRef(flashcards);
  useEffect(() => {
    if (flashcards.length > 0 && flashcards !== prevFlashcardsRef.current) {
      prevFlashcardsRef.current = flashcards;
      setDeck(flashcards);
      setOriginalDeck(flashcards);
      setIndex(0);
      setFlipped(false);
      setShowDetails(false);
    }
  }, [flashcards]);

  const generate = useCallback(async () => {
    setGenerating(true);
    setError(undefined);

    const result = await generateFlashcardsAction(sourceText, knowledge);

    if (result.success && result.flashcards) {
      onGenerated(result.flashcards);
      setDeck(result.flashcards);
      setOriginalDeck(result.flashcards);
      setIndex(0);
      setFlipped(false);
      setShowDetails(false);
      setDifficultyFilter("all");
    } else {
      setError(result.error ?? "Failed to generate flashcards.");
    }

    setGenerating(false);
    emitUsageChanged();
  }, [sourceText, knowledge, onGenerated]);

  const activeDeck = useMemo(
    () => difficultyFilter === "all" ? deck : deck.filter((c) => c.difficulty === difficultyFilter),
    [deck, difficultyFilter]
  );

  const activeDeckRef = useRef(activeDeck);
  activeDeckRef.current = activeDeck;

  const activeCard = activeDeck[index];
  const activeTotal = activeDeck.length;

  const flip = useCallback(() => setFlipped((f) => !f), []);

  const prev = useCallback(() => {
    setFlipped(false);
    setShowDetails(false);
    const len = activeDeckRef.current.length;
    if (len === 0) return;
    setIndex((i) => (i > 0 ? i - 1 : len - 1));
  }, []);

  const next = useCallback(() => {
    setFlipped(false);
    setShowDetails(false);
    const len = activeDeckRef.current.length;
    if (len === 0) return;
    setIndex((i) => (i < len - 1 ? i + 1 : 0));
  }, []);

  const shuffle = useCallback(() => {
    setDeck(shuffleArray(deck));
    setIndex(0);
    setFlipped(false);
    setShowDetails(false);
  }, [deck]);

  const restart = useCallback(() => {
    setDeck(originalDeck);
    setIndex(0);
    setFlipped(false);
    setShowDetails(false);
    setDifficultyFilter("all");
  }, [originalDeck]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "BUTTON" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        flip();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [prev, next, flip]);

  if (generating) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  const populateFromKnowledge = useCallback(() => {
    if (!knowledge || knowledge.terms.length === 0) return;
    const cards: Flashcard[] = knowledge.terms.map((t) => ({
      term: t.term,
      definition: t.definition,
      difficulty: t.difficulty,
      category: t.importance,
    }));
    onGenerated(cards);
    setDeck(cards);
    setOriginalDeck(cards);
    setIndex(0);
    setFlipped(false);
    setShowDetails(false);
    setDifficultyFilter("all");
  }, [knowledge, onGenerated]);

  if (deck.length === 0) {
    const hasKnowledgeTerms = knowledge && knowledge.terms.length > 0;
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          {!sourceText && !hasKnowledgeTerms
            ? "No source text available. Upload a document to generate flashcards."
            : "No flashcards available."}
        </p>
        <div className="flex gap-2">
          {hasKnowledgeTerms && (
            <Button variant="outline" onClick={populateFromKnowledge}>
              Quick Cards from Terms ({knowledge.terms.length})
            </Button>
          )}
          {sourceText && (
            <Button onClick={generate}>
              <Sparkles className="size-4" />
              Generate with AI
            </Button>
          )}
        </div>
        {error && (
          <p className="text-destructive text-center text-sm" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3">
        <p className="text-muted-foreground text-sm">
          {activeTotal > 0 ? index + 1 : 0} of {activeTotal}
          {activeCard?.difficulty && (
            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">
              {activeCard.difficulty}
            </span>
          )}
          {activeCard?.category && (
            <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs">
              {activeCard.category}
            </span>
          )}
        </p>
        {deck.some((c) => c.difficulty) && (
          <select
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value);
              setIndex(0);
              setFlipped(false);
              setShowDetails(false);
            }}
            className="border-input bg-background text-muted-foreground h-7 rounded-md border px-2 text-xs"
            aria-label="Filter by difficulty"
          >
            <option value="all">All difficulties</option>
            <option value="basic">Basic</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        )}
      </div>

      {activeTotal === 0 && difficultyFilter !== "all" ? (
        <p className="text-muted-foreground py-8 text-sm">No cards match this difficulty.</p>
      ) : activeCard ? (
        <>
          <div className="w-full max-w-lg" style={{ perspective: "1000px" }}>
            <button
              onClick={flip}
              aria-label={flipped ? "Show term" : "Show definition"}
              className="relative h-64 w-full cursor-pointer focus:outline-none"
              style={{
                transformStyle: "preserve-3d",
                transition: "transform 0.5s",
                transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              <div
                className="border-border bg-card absolute inset-0 flex items-center justify-center rounded-xl border-2 p-6"
                style={{ backfaceVisibility: "hidden" }}
              >
                <p className="text-center text-xl font-semibold">{activeCard.term}</p>
              </div>
              <div
                className="border-primary/30 bg-card absolute inset-0 flex items-center justify-center rounded-xl border-2 p-6"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <p className="text-center text-base">{activeCard.definition}</p>
              </div>
            </button>
          </div>

          {(activeCard.example || activeCard.commonMistake) && (
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-muted-foreground text-xs hover:text-foreground transition-colors"
            >
              {showDetails ? "Hide details" : "Show example / common mistake"}
            </button>
          )}

          {showDetails && (
            <div className="w-full max-w-lg flex flex-col gap-2 rounded-lg border p-4 text-sm">
              {activeCard.example && (
                <div>
                  <p className="text-xs font-medium">Example</p>
                  <p className="text-muted-foreground text-xs">{activeCard.example}</p>
                </div>
              )}
              {activeCard.commonMistake && (
                <div>
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">Common Mistake</p>
                  <p className="text-muted-foreground text-xs">{activeCard.commonMistake}</p>
                </div>
              )}
            </div>
          )}
        </>
      ) : null}

      <p className="text-muted-foreground text-xs">
        Click card or press Space to flip · Arrow keys to navigate
      </p>

      <div className="bg-muted h-1.5 w-full max-w-lg overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-300"
          style={{ width: `${activeTotal > 0 ? ((index + 1) / activeTotal) * 100 : 0}%` }}
          role="progressbar"
          aria-valuenow={activeTotal > 0 ? index + 1 : 0}
          aria-valuemin={0}
          aria-valuemax={activeTotal || 1}
          aria-label="Flashcard progress"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={prev} aria-label="Previous card">
          <ArrowLeft className="size-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={shuffle} aria-label="Shuffle cards">
          <Shuffle className="size-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={restart} aria-label="Restart deck">
          <RotateCcw className="size-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={next} aria-label="Next card">
          <ArrowRight className="size-4" />
        </Button>
      </div>

      <div className="flex justify-end w-full max-w-lg">
        <Button variant="outline" size="sm" onClick={generate}>
          <Sparkles className="size-4" />
          Regenerate with AI
        </Button>
      </div>
    </div>
  );
}
