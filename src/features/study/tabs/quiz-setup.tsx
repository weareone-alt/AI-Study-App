"use client";

import { Play } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  DIFFICULTY_OPTIONS,
  QUESTION_COUNT_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  QUIZ_MODE_OPTIONS,
  type QuizConfig,
  type QuizMode,
  type QuizDifficulty,
  type QuizQuestionType,
} from "@/lib/ai/ai-types";

interface QuizSetupProps {
  initialConfig: QuizConfig;
  onStart: (config: QuizConfig) => void;
  onStartFromBank?: (config: QuizConfig) => void;
  bankSize?: number;
}

export function QuizSetup({ initialConfig, onStart, onStartFromBank, bankSize = 0 }: QuizSetupProps) {
  const [count, setCount] = useState<number | "custom">(() => {
    const presets = QUESTION_COUNT_OPTIONS as readonly number[];
    return presets.includes(initialConfig.questionCount)
      ? initialConfig.questionCount
      : "custom";
  });
  const [customCount, setCustomCount] = useState(
    String(initialConfig.questionCount)
  );
  const [difficulty, setDifficulty] = useState<QuizDifficulty>(
    initialConfig.difficulty
  );
  const [types, setTypes] = useState<QuizQuestionType[]>(
    initialConfig.questionTypes
  );
  const [mode, setMode] = useState<QuizMode>(initialConfig.mode);

  function toggleType(type: QuizQuestionType) {
    setTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length <= 1) return prev;
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  }

  function selectAllTypes() {
    setTypes(QUESTION_TYPE_OPTIONS.map((t) => t.value));
  }

  function getEffectiveCount(): number {
    if (count === "custom") {
      const parsed = parseInt(customCount, 10);
      if (isNaN(parsed) || parsed < 1) return 1;
      return Math.min(parsed, 50);
    }
    return count;
  }

  function handleStart() {
    onStart({
      questionCount: getEffectiveCount(),
      difficulty,
      questionTypes: types,
      mode,
    });
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5">
      <Card>
        <CardHeader>
          <CardTitle>Question Count</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {QUESTION_COUNT_OPTIONS.map((n) => (
              <Button
                key={n}
                variant={count === n ? "default" : "outline"}
                size="sm"
                onClick={() => setCount(n)}
                aria-pressed={count === n}
              >
                {n}
              </Button>
            ))}
            <Button
              variant={count === "custom" ? "default" : "outline"}
              size="sm"
              onClick={() => setCount("custom")}
              aria-pressed={count === "custom"}
            >
              Custom
            </Button>
          </div>
          {count === "custom" && (
            <input
              type="number"
              min={1}
              max={50}
              value={customCount}
              onChange={(e) => setCustomCount(e.target.value)}
              className="border-input bg-background focus:ring-ring mt-3 h-9 w-24 rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
              aria-label="Custom question count"
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Difficulty</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                variant={difficulty === opt.value ? "default" : "outline"}
                size="sm"
                onClick={() => setDifficulty(opt.value)}
                aria-pressed={difficulty === opt.value}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Question Types</CardTitle>
            <Button variant="ghost" size="xs" onClick={selectAllTypes}>
              Mixed
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {QUESTION_TYPE_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                variant={types.includes(opt.value) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleType(opt.value)}
                aria-pressed={types.includes(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {QUIZ_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setMode(opt.value)}
                className={cn(
                  "rounded-lg border px-4 py-3 text-left transition-colors",
                  mode === opt.value
                    ? "border-primary bg-primary/5"
                    : "hover:bg-accent"
                )}
                aria-pressed={mode === opt.value}
              >
                <p className="text-sm font-medium">{opt.label}</p>
                <p className="text-muted-foreground text-xs">
                  {opt.description}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        <Button onClick={handleStart} size="lg" className="w-full">
          <Play className="size-4" />
          Generate with AI ({getEffectiveCount()} questions)
        </Button>
        {onStartFromBank && bankSize > 0 && (
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => onStartFromBank({
              questionCount: getEffectiveCount(),
              difficulty,
              questionTypes: types,
              mode,
            })}
          >
            Quick Quiz from Bank ({bankSize} saved)
          </Button>
        )}
      </div>
    </div>
  );
}
