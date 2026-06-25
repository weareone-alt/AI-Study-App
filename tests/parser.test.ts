import { describe, it } from "node:test";
import assert from "node:assert";

import { cleanResponse } from "../src/lib/ai/parser/response-cleaner";
import {
  parseJSON,
  parseStudyPackResponse,
  parseQuizResponse,
} from "../src/lib/ai/parser/json-parser";

describe("Response Cleaner", () => {
  it("passes valid JSON through", () => {
    const input = '{"quiz":[]}';
    assert.strictEqual(cleanResponse(input), input);
  });

  it("strips markdown fences", () => {
    const input = '```json\n{"quiz":[]}\n```';
    assert.strictEqual(cleanResponse(input), '{"quiz":[]}');
  });

  it("strips text before JSON", () => {
    const input = 'Here is your quiz:\n{"quiz":[]}';
    assert.strictEqual(cleanResponse(input), '{"quiz":[]}');
  });

  it("fixes trailing commas", () => {
    const input = '{"a":1,}';
    assert.strictEqual(cleanResponse(input), '{"a":1}');
  });

  it("repairs truncated JSON with complete key-value pairs", () => {
    const input = '{"quiz":[{"q":"test"}';
    const result = cleanResponse(input);
    assert.doesNotThrow(() => JSON.parse(result));
  });

  it("repairs truncated array", () => {
    const input = '{"quiz":[{"q":"one"},{"q":"two"}';
    const result = cleanResponse(input);
    assert.doesNotThrow(() => JSON.parse(result));
  });

  it("does not corrupt concatenated objects by injecting commas", () => {
    const input = '{"text": "a}{b"}';
    const result = cleanResponse(input);
    const parsed = JSON.parse(result);
    assert.strictEqual(parsed.text, "a}{b");
  });
});

describe("JSON Parser", () => {
  it("parses valid JSON", () => {
    const result = parseJSON('{"test": true}');
    assert.ok(result.ok);
  });

  it("returns failure for empty string", () => {
    const result = parseJSON("");
    assert.ok(!result.ok);
    if (!result.ok) assert.strictEqual(result.error, "invalid_ai_response");
  });

  it("returns failure for non-JSON", () => {
    const result = parseJSON("this is not json");
    assert.ok(!result.ok);
  });

  it("extracts JSON from markdown fences", () => {
    const result = parseJSON('```json\n{"a":1}\n```');
    assert.ok(result.ok);
  });

  it("extracts JSON with extra text before", () => {
    const result = parseJSON('Here:\n{"a":1}');
    assert.ok(result.ok);
  });
});

describe("parseStudyPackResponse", () => {
  it("parses valid study pack", () => {
    const input = JSON.stringify({
      summary: "Test summary",
      flashcards: [{ term: "A", definition: "B" }],
      studyGuide: [{ title: "T", content: "C" }],
      glossary: [{ term: "X", definition: "Y" }],
    });
    const result = parseStudyPackResponse(input);
    assert.ok(result.ok);
    if (result.ok) {
      assert.strictEqual(result.data.summary, "Test summary");
      assert.strictEqual(result.data.flashcards.length, 1);
    }
  });

  it("returns failure for empty response", () => {
    const result = parseStudyPackResponse("");
    assert.ok(!result.ok);
  });

  it("handles missing summary with default", () => {
    const input = JSON.stringify({
      flashcards: [{ term: "A", definition: "B" }],
      glossary: [{ term: "X", definition: "Y" }],
    });
    const result = parseStudyPackResponse(input);
    assert.ok(result.ok);
  });
});

describe("parseQuizResponse", () => {
  it("parses quiz array at 'quiz' key", () => {
    const input = JSON.stringify({
      quiz: [{ type: "multiple_choice", question: "Q?" }],
    });
    const result = parseQuizResponse(input);
    assert.ok(result.ok);
    if (result.ok) assert.strictEqual(result.data.quiz.length, 1);
  });

  it("parses quiz array at 'questions' key", () => {
    const input = JSON.stringify({
      questions: [{ type: "true_false", question: "Q?" }],
    });
    const result = parseQuizResponse(input);
    assert.ok(result.ok);
  });

  it("parses quiz at first object value when key is custom", () => {
    const input = JSON.stringify({
      data: [{ type: "multiple_choice", question: "Q?" }],
    });
    const result = parseQuizResponse(input);
    assert.ok(result.ok);
  });

  it("returns failure for empty quiz", () => {
    const result = parseQuizResponse('{"quiz":[]}');
    assert.ok(!result.ok);
  });
});
