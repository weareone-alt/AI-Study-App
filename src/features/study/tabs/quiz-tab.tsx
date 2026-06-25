"use client";

import { CheckCircle, RotateCcw, XCircle } from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import { cn } from "@/lib/utils";
import type { QuizConfig, QuizMode, QuizQuestion, QuizQuestionType } from "@/lib/ai/ai-types";
import { DEFAULT_QUIZ_CONFIG } from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import {
  getQuizConfig,
  saveQuizConfig,
} from "@/lib/storage/study-pack-storage";
import { useMounted } from "@/hooks/use-mounted";
import { logAIEvent } from "@/lib/debug";
import { generateQuizAction } from "@/app/(app)/study/actions";
import { emitUsageChanged } from "@/lib/usage-event";
import { buildQuizContext } from "@/prompts/quiz-context";

import { QuizSetup } from "./quiz-setup";

interface QuizTabProps {
  sourceText: string;
  knowledge?: DocumentKnowledge;
  questionBank?: QuizQuestion[];
  onBankUpdate?: (bank: QuizQuestion[]) => void;
}

interface QuizAnswer {
  questionIndex: number;
  userAnswer: string;
  correct: boolean;
}

interface QuizSession {
  questions: QuizQuestion[];
  config: QuizConfig;
  currentIndex: number;
  answers: QuizAnswer[];
  completed: boolean;
}

type Phase = "setup" | "generating" | "answering" | "answered" | "results";

export function QuizTab({ sourceText, knowledge, questionBank, onBankUpdate }: QuizTabProps) {
  const mounted = useMounted();
  const [configLoaded, setConfigLoaded] = useState(false);
  const [savedConfig, setSavedConfig] = useState<QuizConfig | null>(null);
  const [phase, setPhase] = useState<Phase>("setup");
  const [session, setSession] = useState<QuizSession | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [textAnswer, setTextAnswer] = useState("");
  const [genError, setGenError] = useState<string>();

  if (mounted && !configLoaded) {
    setSavedConfig(getQuizConfig());
    setConfigLoaded(true);
  }

  const startQuiz = useCallback(
    async (config: QuizConfig) => {
      saveQuizConfig(config);
      setSavedConfig(config);
      setPhase("generating");
      setGenError(undefined);

      logAIEvent({
        feature: "Quiz",
        stage: "Start",
        message: `Generating ${config.questionCount} questions`,
        details: {
          questionCount: config.questionCount,
          difficulty: config.difficulty,
          types: config.questionTypes.join("+"),
          mode: config.mode,
        },
      });

      try {
        const quizText = buildQuizContext(sourceText, knowledge);
        const result = await generateQuizAction(quizText, config);

        if (result.success && result.questions && result.questions.length > 0) {
          if (onBankUpdate) {
            const existing = questionBank ?? [];
            const existingTexts = new Set(existing.map((q) => q.question.toLowerCase()));
            const newQuestions = result.questions.filter(
              (q) => !existingTexts.has(q.question.toLowerCase())
            );
            if (newQuestions.length > 0) {
              onBankUpdate([...existing, ...newQuestions]);
            }
          }
          setSession({
            questions: result.questions,
            config,
            currentIndex: 0,
            answers: [],
            completed: false,
          });
          setPhase("answering");
          setSelectedAnswer(null);
          setTextAnswer("");
        } else {
          setGenError(result.error ?? "Failed to generate quiz.");
          setPhase("setup");
        }
      } catch {
        setGenError("Quiz generation failed. Check your AI provider in Settings.");
        setPhase("setup");
      } finally {
        emitUsageChanged();
      }
    },
    [sourceText, knowledge, questionBank, onBankUpdate]
  );

  const submitAnswer = useCallback(
    (answer: string) => {
      if (!session) return;
      const q = session.questions[session.currentIndex];
      if (!q) return;

      const userText = answer.trim().toLowerCase();
      const correctText = q.correctAnswer.trim().toLowerCase();
      let correct = false;
      if (q.type === "essay") {
        correct = false;
      } else if (userText.length === 0) {
        correct = false;
      } else if (q.type === "short_answer" || q.type === "fill_in_blank") {
        const correctWords = correctText.split(/\s+/).filter((w) => w.length > 0);
        const userWords = userText.split(/\s+/).filter((w) => w.length > 0);
        const hasWord = (word: string) => userWords.some((uw) => uw === word || (word.length >= 3 && uw.includes(word)));
        correct = userText === correctText
          || (correctWords.length > 0 && correctWords.every(hasWord));
      } else {
        correct = userText === correctText;
      }

      setSelectedAnswer(answer);

      const isEssay = q.type === "essay";
      const isPractice = session.config.mode === "practice";
      const isLast = session.currentIndex + 1 >= session.questions.length;

      let resolvedPhase: Phase;
      if (isPractice) {
        resolvedPhase = "answered";
      } else if (isLast) {
        resolvedPhase = "results";
      } else {
        resolvedPhase = "answering";
      }

      setSession((s) => {
        if (!s) return s;
        const newAnswers = [
          ...s.answers,
          { questionIndex: s.currentIndex, userAnswer: answer, correct },
        ];
        if (resolvedPhase === "answered") {
          return { ...s, answers: newAnswers };
        }
        if (resolvedPhase === "results") {
          return { ...s, answers: newAnswers, completed: true };
        }
        return { ...s, answers: newAnswers, currentIndex: s.currentIndex + 1 };
      });

      setPhase(resolvedPhase);
      if (resolvedPhase === "answering") {
        setSelectedAnswer(null);
        setTextAnswer("");
      }
    },
    [session]
  );

  const sessionRef = useRef(session);
  sessionRef.current = session;

  const nextQuestion = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    const isLast = s.currentIndex + 1 >= s.questions.length;

    if (isLast) {
      setSession((prev) => (prev ? { ...prev, completed: true } : prev));
      setPhase("results");
    } else {
      setSession((prev) => (prev ? { ...prev, currentIndex: prev.currentIndex + 1 } : prev));
      setPhase("answering");
      setSelectedAnswer(null);
      setTextAnswer("");
    }
  }, []);

  const retryQuestion = useCallback(() => {
    setSession((s) => {
      if (!s) return s;
      return { ...s, answers: s.answers.slice(0, -1) };
    });
    setSelectedAnswer(null);
    setTextAnswer("");
    setPhase("answering");
  }, []);

  const startFromBank = useCallback(
    (config: QuizConfig) => {
      if (!questionBank || questionBank.length === 0) return;
      saveQuizConfig(config);
      setSavedConfig(config);
      setGenError(undefined);

      let pool = [...questionBank];
      const diffFiltered = pool.filter((q) => q.difficulty === config.difficulty);
      if (diffFiltered.length > 0) pool = diffFiltered;
      const typeFiltered = pool.filter((q) =>
        config.questionTypes.includes(q.type as QuizQuestionType)
      );
      if (typeFiltered.length > 0) pool = typeFiltered;

      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j]!, pool[i]!];
      }

      const selected = pool.slice(0, config.questionCount);
      if (selected.length === 0) {
        setGenError("No matching questions in bank. Try different settings or generate with AI.");
        return;
      }

      setSession({
        questions: selected,
        config,
        currentIndex: 0,
        answers: [],
        completed: false,
      });
      setPhase("answering");
      setSelectedAnswer(null);
      setTextAnswer("");
    },
    [questionBank]
  );

  const backToSetup = useCallback(() => {
    setSession(null);
    setPhase("setup");
    setSelectedAnswer(null);
    setTextAnswer("");
    setGenError(undefined);
  }, []);

  if (!mounted || !configLoaded) return null;

  if (!sourceText) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        No source text available for quiz generation.
      </p>
    );
  }

  if (phase === "setup") {
    const bankSize = questionBank?.length ?? 0;
    return (
      <div className="flex flex-col gap-4">
        <QuizSetup
          initialConfig={savedConfig ?? DEFAULT_QUIZ_CONFIG}
          onStart={startQuiz}
          onStartFromBank={bankSize > 0 ? startFromBank : undefined}
          bankSize={bankSize}
        />
        {genError && (
          <p className="text-destructive text-center text-sm" role="alert">
            {genError}
          </p>
        )}
      </div>
    );
  }

  if (phase === "generating") {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  if (!session) return null;

  if (phase === "results") {
    return (
      <QuizResults
        session={session}
        onRetry={() => startQuiz(session.config)}
        onSetup={backToSetup}
      />
    );
  }

  const question = session.questions[session.currentIndex];
  if (!question) return null;

  const total = session.questions.length;
  const currentAnswer = session.answers.find(
    (a) => a.questionIndex === session.currentIndex
  );
  const isPractice = session.config.mode === "practice";

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground text-sm">
            Question {session.currentIndex + 1} of {total}
          </p>
          <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs capitalize">
            {question.type.replace(/_/g, " ")}
          </span>
        </div>
        {question.sourceConcept && (
          <p className="text-muted-foreground text-xs">
            Topic: {question.sourceConcept}
          </p>
        )}
      </div>

      <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-300"
          style={{
            width: `${((session.currentIndex + 1) / total) * 100}%`,
          }}
          role="progressbar"
          aria-valuenow={session.currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={total}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{question.question}</CardTitle>
        </CardHeader>
        <CardContent>
          <QuestionInput
            question={question}
            phase={phase}
            mode={session.config.mode}
            selectedAnswer={selectedAnswer}
            textAnswer={textAnswer}
            onTextChange={setTextAnswer}
            onSubmit={submitAnswer}
          />

          {phase === "answered" && isPractice && currentAnswer && (
            <div className="mt-4 flex flex-col gap-3">
              {question.type === "essay" ? (
                <>
                  <div className="rounded-lg border p-3">
                    <p className="mb-1 text-xs font-medium">Model answer:</p>
                    <p className="text-muted-foreground text-sm">{question.correctAnswer}</p>
                  </div>
                  <p className="text-muted-foreground text-sm">{question.explanation}</p>
                  {!currentAnswer.correct ? (
                    <>
                      <p className="text-center text-sm font-medium">How did you do?</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setSession((s) => {
                              if (!s) return s;
                              const updated = s.answers.map((a, i) =>
                                i === s.answers.length - 1 ? { ...a, correct: false } : a
                              );
                              return { ...s, answers: updated };
                            });
                            nextQuestion();
                          }}
                        >
                          <XCircle className="size-4" />
                          Needs Work
                        </Button>
                        <Button
                          className="flex-1"
                          onClick={() => {
                            setSession((s) => {
                              if (!s) return s;
                              const updated = s.answers.map((a, i) =>
                                i === s.answers.length - 1 ? { ...a, correct: true } : a
                              );
                              return { ...s, answers: updated };
                            });
                            nextQuestion();
                          }}
                        >
                          <CheckCircle className="size-4" />
                          Got It Right
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button onClick={nextQuestion} className="w-full">
                      {session.currentIndex + 1 >= total ? "See Results" : "Next Question"}
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <div
                    className={cn(
                      "rounded-lg p-3 text-sm",
                      currentAnswer.correct
                        ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200"
                        : "bg-destructive/5 text-destructive"
                    )}
                  >
                    {currentAnswer.correct ? "Correct!" : "Incorrect"}
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {question.explanation}
                  </p>
                  <div className="flex gap-2">
                    {!currentAnswer.correct && (
                      <Button variant="outline" onClick={retryQuestion}>
                        <RotateCcw className="size-4" />
                        Retry
                      </Button>
                    )}
                    <Button onClick={nextQuestion} className="flex-1">
                      {session.currentIndex + 1 >= total
                        ? "See Results"
                        : "Next Question"}
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function QuestionInput({
  question,
  phase,
  mode,
  selectedAnswer,
  textAnswer,
  onTextChange,
  onSubmit,
}: {
  question: QuizQuestion;
  phase: Phase;
  mode: QuizMode;
  selectedAnswer: string | null;
  textAnswer: string;
  onTextChange: (v: string) => void;
  onSubmit: (answer: string) => void;
}) {
  const disabled = phase === "answered";
  const showFeedback = phase === "answered" && mode === "practice";

  if (
    (question.type === "multiple_choice" || question.type === "true_false") &&
    question.options
  ) {
    return (
      <div className="flex flex-col gap-2" role="radiogroup">
        {question.options.map((option) => {
          const isSelected = selectedAnswer === option;
          const isCorrect = option === question.correctAnswer;

          return (
            <button
              key={option}
              onClick={() => !disabled && onSubmit(option)}
              disabled={disabled}
              aria-pressed={isSelected}
              className={cn(
                "rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                !disabled &&
                  "hover:bg-accent hover:border-primary/30 cursor-pointer",
                showFeedback &&
                  isCorrect &&
                  "border-green-500 bg-green-50 dark:bg-green-950",
                showFeedback &&
                  isSelected &&
                  !isCorrect &&
                  "border-destructive bg-destructive/5"
              )}
            >
              <span className="flex items-center gap-2">
                {showFeedback && isCorrect && (
                  <CheckCircle className="size-4 shrink-0 text-green-600" />
                )}
                {showFeedback && isSelected && !isCorrect && (
                  <XCircle className="text-destructive size-4 shrink-0" />
                )}
                {option}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  if (question.type === "essay") {
    return (
      <div className="flex flex-col gap-3">
        <textarea
          value={textAnswer}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Write your answer..."
          disabled={disabled}
          rows={5}
          className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring w-full resize-y rounded-lg border p-3 text-sm focus:ring-2 focus:outline-none"
          aria-label="Your answer"
        />
        {!disabled && (
          <Button
            onClick={() => onSubmit(textAnswer.trim())}
            disabled={!textAnswer.trim()}
            size="sm"
          >
            Submit Answer
          </Button>
        )}
        {showFeedback && (
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium">Model answer:</p>
            <p className="text-muted-foreground text-xs">
              {question.correctAnswer}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={textAnswer}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder={
          question.type === "fill_in_blank"
            ? "Fill in the blank..."
            : "Type your answer..."
        }
        disabled={disabled}
        onKeyDown={(e) => {
          if (e.key === "Enter" && textAnswer.trim()) {
            onSubmit(textAnswer.trim());
          }
        }}
        className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-9 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
        aria-label="Your answer"
      />
      {!disabled && (
        <Button
          onClick={() => onSubmit(textAnswer.trim())}
          disabled={!textAnswer.trim()}
          size="sm"
        >
          Submit Answer
        </Button>
      )}
      {showFeedback && (
        <p className="text-xs text-green-600 dark:text-green-400">
          Correct answer: {question.correctAnswer}
        </p>
      )}
    </div>
  );
}

function QuizResults({
  session,
  onRetry,
  onSetup,
}: {
  session: QuizSession;
  onRetry: () => void;
  onSetup: () => void;
}) {
  const { questions, answers } = session;
  const total = questions.length;
  const correctCount = answers.filter((a) => a.correct).length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const wrong = answers.filter((a) => !a.correct);

  const conceptMap = new Map<string, { total: number; correct: number }>();
  for (const a of answers) {
    const q = questions[a.questionIndex];
    if (!q?.sourceConcept) continue;
    const concept = q.sourceConcept;
    const entry = conceptMap.get(concept) ?? { total: 0, correct: 0 };
    entry.total++;
    if (a.correct) entry.correct++;
    conceptMap.set(concept, entry);
  }
  const concepts = Array.from(conceptMap.entries()).sort(
    ([, a], [, b]) => a.correct / a.total - b.correct / b.total
  );

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-6">
      <Card className="w-full text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Quiz Complete</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold">{percentage}%</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {correctCount} of {total} correct
          </p>
        </CardContent>
      </Card>

      {concepts.length > 0 && (
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-sm">Concept Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {concepts.map(([concept, stats]) => {
                const pct = Math.round((stats.correct / stats.total) * 100);
                return (
                  <div key={concept} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 flex-1 truncate text-sm">{concept}</span>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-xs font-medium",
                        pct === 100
                          ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                          : pct >= 50
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300"
                            : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                      )}
                    >
                      {stats.correct}/{stats.total}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {wrong.length > 0 && (
        <div className="flex w-full flex-col gap-3">
          <h3 className="text-sm font-medium">Review incorrect answers</h3>
          {wrong.map((a) => {
            const q = questions[a.questionIndex];
            if (!q) return null;
            return (
              <Card key={a.questionIndex} size="sm">
                <CardContent>
                  {q.sourceConcept && (
                    <p className="text-muted-foreground mb-1 text-xs">{q.sourceConcept}</p>
                  )}
                  <p className="mb-1 text-sm font-medium">{q.question}</p>
                  <p className="text-destructive text-xs">
                    Your answer: {a.userAnswer}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    Correct: {q.correctAnswer}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {q.explanation}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onSetup}>
          Change Settings
        </Button>
        <Button onClick={onRetry}>
          <RotateCcw className="size-4" />
          Retry Quiz
        </Button>
      </div>
    </div>
  );
}
