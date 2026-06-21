import { describe, it } from "node:test";
import assert from "node:assert";

import { validateQuiz } from "../src/lib/ai/validation/quiz-validator";
import { normalizeQuiz } from "../src/lib/ai/normalize/quiz-normalizer";
import type { QuizQuestionType } from "../src/lib/ai/ai-types";

// These tests simulate the quiz service pipeline without calling AI.
// They verify count enforcement, type filtering, and regression bugs.

function simulatePipeline(
  rawQuestions: Record<string, unknown>[],
  selectedTypes: QuizQuestionType[],
  requestedCount: number
) {
  const validated = validateQuiz(rawQuestions);
  const normalized = normalizeQuiz(validated);

  const filtered = normalized.questions.filter((q) =>
    selectedTypes.includes(q.type as QuizQuestionType)
  );

  return filtered.slice(0, requestedCount);
}

function makeMCQuestion(question: string, answer: string) {
  return {
    type: "multiple_choice",
    question,
    options: [answer, "Wrong A", "Wrong B", "Wrong C"],
    correctAnswer: answer,
    explanation: "Test explanation.",
  };
}

function makeTFQuestion(question: string, answer: string) {
  return {
    type: "true_false",
    question,
    options: ["True", "False"],
    correctAnswer: answer,
    explanation: "Test explanation.",
  };
}

function makeSAQuestion(question: string, answer: string) {
  return {
    type: "short_answer",
    question,
    correctAnswer: answer,
    explanation: "Test explanation.",
  };
}

describe("Quiz Pipeline — Count Enforcement", () => {
  it("returns exactly 5 when 5 valid MC questions", () => {
    const raw = Array.from({ length: 5 }, (_, i) =>
      makeMCQuestion(`Question ${i + 1}?`, `Answer ${i + 1}`)
    );
    const result = simulatePipeline(raw, ["multiple_choice"], 5);
    assert.strictEqual(result.length, 5);
  });

  it("returns exactly 10 when 10 valid MC questions", () => {
    const raw = Array.from({ length: 10 }, (_, i) =>
      makeMCQuestion(`Question ${i + 1}?`, `Answer ${i + 1}`)
    );
    const result = simulatePipeline(raw, ["multiple_choice"], 10);
    assert.strictEqual(result.length, 10);
  });

  it("returns exactly 20 when 20 valid MC questions", () => {
    const raw = Array.from({ length: 20 }, (_, i) =>
      makeMCQuestion(`Question ${i + 1}?`, `Answer ${i + 1}`)
    );
    const result = simulatePipeline(raw, ["multiple_choice"], 20);
    assert.strictEqual(result.length, 20);
  });

  it("returns 4 when 1 of 5 is invalid", () => {
    const raw = [
      makeMCQuestion("Valid question one?", "Answer"),
      makeMCQuestion("Valid question two?", "Answer"),
      makeMCQuestion("Valid question three?", "Answer"),
      makeMCQuestion("Valid question four?", "Answer"),
      {
        type: "multiple_choice",
        question: "No answer here",
        options: ["A", "B", "C", "D"],
        explanation: "x",
      },
    ];
    const result = simulatePipeline(raw, ["multiple_choice"], 5);
    assert.strictEqual(result.length, 4);
  });

  it("does not pad with fake questions", () => {
    const raw = [makeMCQuestion("Only one valid?", "Yes")];
    const result = simulatePipeline(raw, ["multiple_choice"], 5);
    assert.strictEqual(result.length, 1);
  });
});

describe("Quiz Pipeline — Type Filtering", () => {
  it("MC+TF selection never returns short_answer", () => {
    const raw = [
      makeMCQuestion("MC question here?", "MC Answer"),
      makeTFQuestion("TF question here?", "True"),
      makeSAQuestion("SA should be removed?", "Yes"),
      makeMCQuestion("Another MC question?", "Another"),
      makeTFQuestion("Another TF question?", "False"),
    ];
    const result = simulatePipeline(raw, ["multiple_choice", "true_false"], 5);
    assert.ok(
      result.every(
        (q) => q.type === "multiple_choice" || q.type === "true_false"
      )
    );
    assert.ok(!result.some((q) => q.type === "short_answer"));
  });

  it("MC only selection returns only MC", () => {
    const raw = [
      makeMCQuestion("MC one?", "A1"),
      makeTFQuestion("TF leaked?", "True"),
      makeMCQuestion("MC two?", "A2"),
    ];
    const result = simulatePipeline(raw, ["multiple_choice"], 5);
    assert.ok(result.every((q) => q.type === "multiple_choice"));
    assert.strictEqual(result.length, 2);
  });

  it("TF only selection returns only TF", () => {
    const raw = [
      makeTFQuestion("TF one?", "True"),
      makeMCQuestion("MC leaked?", "A"),
      makeTFQuestion("TF two?", "False"),
    ];
    const result = simulatePipeline(raw, ["true_false"], 5);
    assert.ok(result.every((q) => q.type === "true_false"));
    assert.strictEqual(result.length, 2);
  });

  it("modified_true_false type is not accepted", () => {
    const raw = [
      {
        type: "modified_true_false",
        question: "This should not appear?",
        options: ["True", "False"],
        correctAnswer: "False",
        explanation: "x",
      },
      makeMCQuestion("Valid MC here?", "Yes"),
    ];
    const result = simulatePipeline(raw, ["multiple_choice", "true_false"], 5);
    assert.ok(
      !result.some((q) => q.type === ("modified_true_false" as string))
    );
  });
});

describe("Quiz Pipeline — AI Failure Scenarios", () => {
  it("handles empty array", () => {
    const result = simulatePipeline([], ["multiple_choice"], 5);
    assert.strictEqual(result.length, 0);
  });

  it("handles all invalid questions", () => {
    const raw = [{ type: "mc", question: "Hi" }, { question: "No type" }, {}];
    const result = simulatePipeline(
      raw as Record<string, unknown>[],
      ["multiple_choice"],
      5
    );
    assert.strictEqual(result.length, 0);
  });

  it("handles mixed valid and invalid", () => {
    const raw = [
      makeMCQuestion("Valid one?", "Yes"),
      { type: "mc", question: "Bad" },
      makeMCQuestion("Valid two?", "No"),
      null,
      makeTFQuestion("Valid TF?", "True"),
    ];
    const result = simulatePipeline(
      raw.filter(Boolean) as Record<string, unknown>[],
      ["multiple_choice", "true_false"],
      5
    );
    assert.strictEqual(result.length, 3);
  });

  it("normalizes hyphenated types from AI", () => {
    const raw = [
      {
        type: "multiple-choice",
        question: "Hyphenated type question?",
        options: ["A", "B", "C", "D"],
        correctAnswer: "A",
        explanation: "x",
      },
      {
        type: "true-false",
        question: "Another hyphenated type?",
        options: ["True", "False"],
        correctAnswer: "True",
        explanation: "x",
      },
    ];
    const result = simulatePipeline(raw, ["multiple_choice", "true_false"], 5);
    assert.strictEqual(result.length, 2);
    assert.strictEqual(result[0]?.type, "multiple_choice");
    assert.strictEqual(result[1]?.type, "true_false");
  });
});
