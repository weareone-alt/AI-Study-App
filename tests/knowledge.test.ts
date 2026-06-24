import { describe, it } from "node:test";
import assert from "node:assert";

import {
  validateKnowledge,
  emptyKnowledge,
  splitIntoChunks,
  dedupByKey,
} from "../src/lib/ai/knowledge/knowledge-extractor";

describe("emptyKnowledge", () => {
  it("returns valid empty structure", () => {
    const k = emptyKnowledge();
    assert.strictEqual(k.metadata.title, "");
    assert.strictEqual(k.metadata.language, "en");
    assert.deepStrictEqual(k.terms, []);
    assert.deepStrictEqual(k.concepts, []);
    assert.deepStrictEqual(k.headings, []);
    assert.deepStrictEqual(k.relationships, []);
    assert.deepStrictEqual(k.processes, []);
    assert.deepStrictEqual(k.examples, []);
    assert.deepStrictEqual(k.people, []);
    assert.deepStrictEqual(k.questions, []);
    assert.deepStrictEqual(k.commonMistakes, []);
    assert.ok(k.extractedAt);
  });
});

describe("validateKnowledge", () => {
  it("handles empty object", () => {
    const k = validateKnowledge({});
    assert.strictEqual(k.terms.length, 0);
    assert.strictEqual(k.concepts.length, 0);
  });

  it("extracts valid metadata", () => {
    const k = validateKnowledge({
      metadata: {
        title: "Biology 101",
        subject: "Biology",
        language: "en",
        pageCount: 5,
        wordCount: 1000,
        documentType: "textbook",
        keywords: ["cells", "dna"],
      },
    });
    assert.strictEqual(k.metadata.title, "Biology 101");
    assert.strictEqual(k.metadata.subject, "Biology");
    assert.strictEqual(k.metadata.documentType, "textbook");
    assert.deepStrictEqual(k.metadata.keywords, ["cells", "dna"]);
  });

  it("defaults invalid metadata fields", () => {
    const k = validateKnowledge({
      metadata: { title: 123, language: null },
    });
    assert.strictEqual(k.metadata.title, "");
    assert.strictEqual(k.metadata.language, "en");
  });

  it("rejects invalid documentType", () => {
    const k = validateKnowledge({
      metadata: { documentType: "invalid_type" },
    });
    assert.strictEqual(k.metadata.documentType, undefined);
  });

  it("extracts valid terms", () => {
    const k = validateKnowledge({
      terms: [
        { term: "Photosynthesis", definition: "Process of converting light", importance: "critical", difficulty: "intermediate" },
        { term: "Mitosis", definition: "Cell division", relatedTerms: ["Meiosis"] },
      ],
    });
    assert.strictEqual(k.terms.length, 2);
    assert.strictEqual(k.terms[0]!.term, "Photosynthesis");
    assert.strictEqual(k.terms[0]!.importance, "critical");
    assert.strictEqual(k.terms[1]!.relatedTerms[0], "Meiosis");
  });

  it("rejects terms missing required fields", () => {
    const k = validateKnowledge({
      terms: [
        { term: "Valid", definition: "Has both" },
        { term: "Missing definition" },
        { definition: "Missing term" },
        null,
        "not an object",
      ],
    });
    assert.strictEqual(k.terms.length, 1);
    assert.strictEqual(k.terms[0]!.term, "Valid");
  });

  it("defaults invalid importance/difficulty", () => {
    const k = validateKnowledge({
      terms: [{ term: "Test", definition: "Def", importance: "bogus", difficulty: "bogus" }],
    });
    assert.strictEqual(k.terms[0]!.importance, "important");
    assert.strictEqual(k.terms[0]!.difficulty, "intermediate");
  });

  it("extracts valid concepts", () => {
    const k = validateKnowledge({
      concepts: [
        {
          name: "Evolution",
          explanation: "Change over time",
          importance: "critical",
          difficulty: "advanced",
          learningType: "understand",
          prerequisites: ["Genetics"],
          relatedConcepts: ["Natural Selection"],
        },
      ],
    });
    assert.strictEqual(k.concepts.length, 1);
    assert.strictEqual(k.concepts[0]!.name, "Evolution");
    assert.strictEqual(k.concepts[0]!.learningType, "understand");
    assert.deepStrictEqual(k.concepts[0]!.prerequisites, ["Genetics"]);
  });

  it("rejects concepts without name", () => {
    const k = validateKnowledge({
      concepts: [{ explanation: "No name" }, { name: "Valid" }],
    });
    assert.strictEqual(k.concepts.length, 1);
  });

  it("extracts valid relationships", () => {
    const k = validateKnowledge({
      relationships: [
        { from: "A", to: "B", type: "cause_effect", description: "A causes B" },
      ],
    });
    assert.strictEqual(k.relationships.length, 1);
    assert.strictEqual(k.relationships[0]!.type, "cause_effect");
  });

  it("defaults invalid relationship type", () => {
    const k = validateKnowledge({
      relationships: [{ from: "A", to: "B", type: "invalid" }],
    });
    assert.strictEqual(k.relationships[0]!.type, "classification");
  });

  it("rejects relationships missing from/to", () => {
    const k = validateKnowledge({
      relationships: [
        { from: "A", to: "B" },
        { from: "A" },
        { to: "B" },
      ],
    });
    assert.strictEqual(k.relationships.length, 1);
  });

  it("extracts valid processes", () => {
    const k = validateKnowledge({
      processes: [
        { name: "Cell Division", steps: ["Step 1", "Step 2"], result: "Two cells" },
      ],
    });
    assert.strictEqual(k.processes.length, 1);
    assert.strictEqual(k.processes[0]!.steps.length, 2);
  });

  it("extracts valid examples", () => {
    const k = validateKnowledge({
      examples: [
        { concept: "Osmosis", example: "Water through membrane", explanation: "..." },
      ],
    });
    assert.strictEqual(k.examples.length, 1);
  });

  it("extracts valid people", () => {
    const k = validateKnowledge({
      people: [{ name: "Darwin", contribution: "Evolution theory", importance: "critical" }],
    });
    assert.strictEqual(k.people.length, 1);
    assert.strictEqual(k.people[0]!.importance, "critical");
  });

  it("extracts valid questions", () => {
    const k = validateKnowledge({
      questions: [{ question: "What is DNA?", answer: "Genetic material", concept: "Genetics" }],
    });
    assert.strictEqual(k.questions.length, 1);
    assert.strictEqual(k.questions[0]!.answer, "Genetic material");
  });

  it("extracts valid commonMistakes", () => {
    const k = validateKnowledge({
      commonMistakes: [
        { concept: "Evolution", mistake: "Humans from monkeys", correction: "Common ancestor" },
      ],
    });
    assert.strictEqual(k.commonMistakes.length, 1);
  });

  it("handles non-array categories gracefully", () => {
    const k = validateKnowledge({
      terms: "not an array",
      concepts: 42,
      headings: null,
      relationships: {},
    });
    assert.strictEqual(k.terms.length, 0);
    assert.strictEqual(k.concepts.length, 0);
    assert.strictEqual(k.headings.length, 0);
    assert.strictEqual(k.relationships.length, 0);
  });

  it("filters non-string keywords", () => {
    const k = validateKnowledge({
      metadata: { keywords: ["valid", 123, null, "also valid"] },
    });
    assert.deepStrictEqual(k.metadata.keywords, ["valid", "also valid"]);
  });
});

describe("splitIntoChunks", () => {
  it("returns single chunk for small text", () => {
    const chunks = splitIntoChunks("Hello world", 100);
    assert.strictEqual(chunks.length, 1);
    assert.strictEqual(chunks[0], "Hello world");
  });

  it("splits large text into multiple chunks", () => {
    const para1 = "A".repeat(50);
    const para2 = "B".repeat(50);
    const text = `${para1}\n\n${para2}`;
    const chunks = splitIntoChunks(text, 60);
    assert.strictEqual(chunks.length, 2);
  });

  it("handles oversized paragraphs", () => {
    const huge = "X".repeat(200);
    const chunks = splitIntoChunks(huge, 100);
    assert.ok(chunks.length >= 1);
    assert.ok(chunks[0]!.length <= 200);
  });

  it("returns single empty chunk for empty text", () => {
    const chunks = splitIntoChunks("", 100);
    assert.strictEqual(chunks.length, 1);
  });
});

describe("dedupByKey", () => {
  it("removes duplicates by key", () => {
    const items = [
      { name: "Apple" },
      { name: "Banana" },
      { name: "apple" },
    ];
    const result = dedupByKey(items, (i) => i.name);
    assert.strictEqual(result.length, 2);
  });

  it("keeps first occurrence", () => {
    const items = [
      { name: "A", val: 1 },
      { name: "a", val: 2 },
    ];
    const result = dedupByKey(items, (i) => i.name);
    assert.strictEqual(result[0]!.val, 1);
  });

  it("handles empty array", () => {
    const result = dedupByKey([], (i: string) => i);
    assert.strictEqual(result.length, 0);
  });
});
