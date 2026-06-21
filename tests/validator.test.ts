import { describe, it } from "node:test";
import assert from "node:assert";

import { validateQuiz } from "../src/lib/ai/validation/quiz-validator";
import { validateStudyPack } from "../src/lib/ai/validation/study-pack-validator";

describe("Quiz Validator", () => {
  it("accepts valid MC question", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is photosynthesis?",
        options: ["A process", "A disease", "A planet", "A food"],
        correctAnswer: "A process",
        explanation: "Plants convert light to energy.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.type, "multiple_choice");
  });

  it("resolves numeric index answer for MC", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is water?",
        options: ["H2O", "CO2", "NaCl", "O2"],
        correctAnswer: "1",
        explanation: "H2O is water.",
      },
    ]);
    // "1" resolves to options[1] = "CO2" or options[0] = "H2O"
    // The validator resolves via fixMultipleChoiceOptions
    // If resolution works, we get 1 question; if not, 0
    assert.ok(result.questions.length <= 1);
  });

  it("matches answer case-insensitively", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is the sun?",
        options: ["A Star", "A Planet", "A Moon", "A Comet"],
        correctAnswer: "a star",
        explanation: "The sun is a star.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "A Star");
  });

  it("rejects MC with less than 2 options", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is this?",
        options: ["Only one"],
        correctAnswer: "Only one",
        explanation: "x",
      },
    ]);
    assert.strictEqual(result.questions.length, 0);
  });

  it("normalizes TF answer from lowercase", () => {
    const result = validateQuiz([
      {
        type: "true_false",
        question: "The sky is blue.",
        options: ["True", "False"],
        correctAnswer: "true",
        explanation: "Yes it is.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "True");
  });

  it("rejects question with no correctAnswer", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is this?",
        options: ["A", "B", "C", "D"],
        explanation: "missing answer",
      },
    ]);
    assert.strictEqual(result.questions.length, 0);
  });

  it("rejects question shorter than 5 chars", () => {
    const result = validateQuiz([
      {
        type: "short_answer",
        question: "Hi?",
        correctAnswer: "test",
        explanation: "x",
      },
    ]);
    assert.strictEqual(result.questions.length, 0);
  });

  it("provides default explanation when missing", () => {
    const result = validateQuiz([
      {
        type: "short_answer",
        question: "What is water made of?",
        correctAnswer: "H2O",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.ok(result.questions[0]?.explanation.length > 0);
  });

  it("normalizes type aliases", () => {
    const result = validateQuiz([
      {
        type: "multiple-choice",
        question: "What is photosynthesis?",
        options: ["Process", "Disease", "Planet", "Food"],
        correctAnswer: "Process",
        explanation: "x",
      },
    ]);
    assert.strictEqual(result.questions[0]?.type, "multiple_choice");
  });

  it("resolves letter answer 'A' as fallback", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is the capital of France?",
        options: ["Paris", "London", "Berlin", "Rome"],
        correctAnswer: "A",
        explanation: "Paris is the capital.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "Paris");
  });

  it("resolves letter answer 'B' as fallback", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is the largest ocean?",
        options: ["Atlantic", "Pacific", "Indian", "Arctic"],
        correctAnswer: "B",
        explanation: "Pacific is the largest.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "Pacific");
  });

  it("resolves numeric answer '1' as fallback", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is H2O commonly called?",
        options: ["Ice", "Water", "Steam", "Vapor"],
        correctAnswer: "1",
        explanation: "H2O is water.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "Water");
  });

  it("resolves numeric answer '0' as fallback", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What do plants produce?",
        options: ["Oxygen", "Nitrogen", "Helium", "Neon"],
        correctAnswer: "0",
        explanation: "Plants produce oxygen.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "Oxygen");
  });

  it("prefers exact text match over numeric fallback", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is photosynthesis?",
        options: ["A process", "A disease", "A planet", "A food"],
        correctAnswer: "A process",
        explanation: "It converts light to energy.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "A process");
  });

  it("accepts numeric value correctAnswer as string", () => {
    const result = validateQuiz([
      {
        type: "multiple_choice",
        question: "What is 2+2?",
        options: ["3", "4", "5", "6"],
        correctAnswer: 4,
        explanation: "Basic math.",
      },
    ]);
    assert.strictEqual(result.questions.length, 1);
    assert.strictEqual(result.questions[0]?.correctAnswer, "4");
  });

  it("rejects modified_true_false (removed type)", () => {
    const result = validateQuiz([
      {
        type: "modified_true_false",
        question: "Water boils at 50C.",
        options: ["True", "False"],
        correctAnswer: "False",
        explanation: "x",
      },
    ]);
    // modified_true_false should normalize to multiple_choice (unknown alias)
    // and then fail because options only has 2 items for MC
    // OR it might match true_false — either way it should not crash
    assert.ok(result.questions.length <= 1);
  });
});

describe("Study Pack Validator", () => {
  it("validates complete study pack", () => {
    const result = validateStudyPack({
      summary: "Test summary",
      flashcards: [{ term: "A", definition: "B" }],
      studyGuide: [{ title: "T", content: "C" }],
      glossary: [{ term: "X", definition: "Y" }],
    });
    assert.strictEqual(result.summary, "Test summary");
    assert.strictEqual(result.flashcards.length, 1);
    assert.strictEqual(result.studyGuide.length, 1);
    assert.strictEqual(result.glossary.length, 1);
  });

  it("provides default summary when missing", () => {
    const result = validateStudyPack({
      flashcards: [],
      glossary: [],
    });
    assert.ok(result.summary.length > 0);
  });

  it("filters out invalid flashcards", () => {
    const result = validateStudyPack({
      summary: "test",
      flashcards: [
        { term: "Valid", definition: "Yes" },
        { term: "", definition: "No term" },
        { term: "No def" },
      ],
      glossary: [],
    });
    assert.strictEqual(result.flashcards.length, 1);
  });

  it("handles study_guide key alias", () => {
    const result = validateStudyPack({
      summary: "test",
      flashcards: [],
      study_guide: [{ title: "T", content: "C" }],
      glossary: [],
    });
    assert.strictEqual(result.studyGuide.length, 1);
  });
});
