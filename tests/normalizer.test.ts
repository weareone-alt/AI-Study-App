import { describe, it } from "node:test";
import assert from "node:assert";

import { normalizeQuiz } from "../src/lib/ai/normalize/quiz-normalizer";
import { normalizeStudyPack } from "../src/lib/ai/normalize/study-pack-normalizer";
import type { ValidatedQuiz } from "../src/lib/ai/validation/schema";

describe("Quiz Normalizer", () => {
  it("normalizes multiple-choice to multiple_choice", () => {
    const input: ValidatedQuiz = {
      questions: [
        {
          type: "multiple-choice" as "multiple_choice",
          question: "What is photosynthesis?",
          options: ["Process", "Disease", "Planet", "Food"],
          correctAnswer: "Process",
          explanation: "x",
        },
      ],
    };
    const result = normalizeQuiz(input);
    assert.strictEqual(result.questions[0]?.type, "multiple_choice");
  });

  it("normalizes difficulty to lowercase", () => {
    const input: ValidatedQuiz = {
      questions: [
        {
          type: "short_answer",
          question: "What is H2O?",
          correctAnswer: "Water",
          explanation: "x",
          difficulty: "EASY" as "easy",
        },
      ],
    };
    const result = normalizeQuiz(input);
    assert.strictEqual(result.questions[0]?.difficulty, "easy");
  });

  it("trims whitespace from questions", () => {
    const input: ValidatedQuiz = {
      questions: [
        {
          type: "short_answer",
          question: "  What is water?  ",
          correctAnswer: "  H2O  ",
          explanation: "  test  ",
        },
      ],
    };
    const result = normalizeQuiz(input);
    assert.strictEqual(result.questions[0]?.question, "What is water?");
    assert.strictEqual(result.questions[0]?.correctAnswer, "H2O");
    assert.strictEqual(result.questions[0]?.explanation, "test");
  });

  it("removes duplicate MC options", () => {
    const input: ValidatedQuiz = {
      questions: [
        {
          type: "multiple_choice",
          question: "What is water?",
          options: ["H2O", "CO2", "H2O", "NaCl"],
          correctAnswer: "H2O",
          explanation: "x",
        },
      ],
    };
    const result = normalizeQuiz(input);
    const opts = result.questions[0]?.options ?? [];
    const unique = new Set(opts.map((o) => o.toLowerCase()));
    assert.strictEqual(unique.size, opts.length);
  });

  it("keeps stable option order (no shuffling)", () => {
    const input: ValidatedQuiz = {
      questions: [
        {
          type: "true_false",
          question: "The sky is blue.",
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "x",
        },
      ],
    };
    const result = normalizeQuiz(input);
    assert.deepStrictEqual(result.questions[0]?.options, ["True", "False"]);
  });

  it("rejects question with short text after trim", () => {
    const input: ValidatedQuiz = {
      questions: [
        {
          type: "short_answer",
          question: "   Hi   ",
          correctAnswer: "x",
          explanation: "x",
        },
      ],
    };
    const result = normalizeQuiz(input);
    assert.strictEqual(result.questions.length, 0);
  });
});

describe("Study Pack Normalizer", () => {
  it("trims summary whitespace", () => {
    const result = normalizeStudyPack({
      summary: "  Hello world  ",
      flashcards: [],
      studyGuide: [],
      glossary: [],
    });
    assert.strictEqual(result.summary, "Hello world");
  });

  it("sorts glossary alphabetically case-insensitive", () => {
    const result = normalizeStudyPack({
      summary: "test",
      flashcards: [],
      studyGuide: [],
      glossary: [
        { term: "banana", definition: "fruit" },
        { term: "Apple", definition: "fruit" },
        { term: "cat", definition: "animal" },
      ],
    });
    assert.deepStrictEqual(
      result.glossary.map((g) => g.term),
      ["Apple", "banana", "cat"]
    );
  });

  it("removes duplicate glossary terms", () => {
    const result = normalizeStudyPack({
      summary: "test",
      flashcards: [],
      studyGuide: [],
      glossary: [
        { term: "Water", definition: "H2O" },
        { term: "water", definition: "liquid" },
      ],
    });
    assert.strictEqual(result.glossary.length, 1);
  });

  it("removes empty flashcards", () => {
    const result = normalizeStudyPack({
      summary: "test",
      flashcards: [
        { term: "Valid", definition: "Yes" },
        { term: "", definition: "No term" },
        { term: "No def", definition: "" },
      ],
      studyGuide: [],
      glossary: [],
    });
    assert.strictEqual(result.flashcards.length, 1);
  });

  it("removes empty study guide sections", () => {
    const result = normalizeStudyPack({
      summary: "test",
      flashcards: [],
      studyGuide: [
        { title: "Good", content: "Content" },
        { title: "", content: "No title" },
        { title: "No content", content: "" },
      ],
      glossary: [],
    });
    assert.strictEqual(result.studyGuide.length, 1);
  });

  it("provides default for empty summary", () => {
    const result = normalizeStudyPack({
      summary: "   ",
      flashcards: [],
      studyGuide: [],
      glossary: [],
    });
    assert.strictEqual(result.summary, "No summary available.");
  });
});
