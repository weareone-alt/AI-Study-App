import type { DocumentKnowledge } from "./knowledge-types";
import { buildKnowledgeExtractionPrompt } from "./knowledge-prompt";
import { getOrchestrator } from "../orchestrator/ai-orchestrator";
import { parseJSON } from "../parser/json-parser";
import { withRetry } from "../safety/retry-system";
import { withTimeout } from "../safety/timeout-handler";
import { logAIEvent, logError } from "@/lib/debug";

const MAX_INPUT_LOCAL = 15_000;
const MAX_INPUT_CLOUD = 100_000;
const TIMEOUT_MS = 180000;

function getMaxInput(): number {
  const provider = process.env.AI_PROVIDER ?? "ollama";
  return provider === "ollama" ? MAX_INPUT_LOCAL : MAX_INPUT_CLOUD;
}

function cap(text: string): string {
  const trimmed = text.trim();
  const limit = getMaxInput();
  return trimmed.length > limit ? trimmed.slice(0, limit) : trimmed;
}

function emptyKnowledge(): DocumentKnowledge {
  return {
    metadata: {
      title: "",
      subject: "",
      language: "en",
      pageCount: 0,
      wordCount: 0,
    },
    headings: [],
    terms: [],
    concepts: [],
    relationships: [],
    processes: [],
    examples: [],
    people: [],
    questions: [],
    commonMistakes: [],
    extractedAt: new Date().toISOString(),
  };
}

function validateKnowledge(raw: Record<string, unknown>): DocumentKnowledge {
  const knowledge = emptyKnowledge();

  if (raw.metadata && typeof raw.metadata === "object") {
    const m = raw.metadata as Record<string, unknown>;
    knowledge.metadata.title =
      typeof m.title === "string" ? m.title : knowledge.metadata.title;
    knowledge.metadata.subject = typeof m.subject === "string" ? m.subject : "";
    knowledge.metadata.language =
      typeof m.language === "string" ? m.language : "en";
    knowledge.metadata.pageCount =
      typeof m.pageCount === "number" ? m.pageCount : 0;
    knowledge.metadata.wordCount =
      typeof m.wordCount === "number" ? m.wordCount : 0;
  }

  if (Array.isArray(raw.headings)) {
    knowledge.headings = raw.headings
      .filter(
        (h: unknown) =>
          typeof h === "object" &&
          h !== null &&
          typeof (h as Record<string, unknown>).text === "string"
      )
      .map((h: unknown) => {
        const obj = h as Record<string, unknown>;
        return {
          text: String(obj.text),
          level: typeof obj.level === "number" ? obj.level : 1,
          parentHeading:
            typeof obj.parentHeading === "string"
              ? obj.parentHeading
              : undefined,
        };
      });
  }

  if (Array.isArray(raw.terms)) {
    knowledge.terms = raw.terms
      .filter(
        (t: unknown) =>
          typeof t === "object" &&
          t !== null &&
          typeof (t as Record<string, unknown>).term === "string" &&
          typeof (t as Record<string, unknown>).definition === "string"
      )
      .map((t: unknown) => {
        const obj = t as Record<string, unknown>;
        return {
          term: String(obj.term),
          definition: String(obj.definition),
          importance: validateImportance(obj.importance),
          difficulty: validateDifficulty(obj.difficulty),
          relatedTerms: Array.isArray(obj.relatedTerms)
            ? obj.relatedTerms
                .filter((r: unknown) => typeof r === "string")
                .map(String)
            : [],
        };
      });
  }

  if (Array.isArray(raw.concepts)) {
    knowledge.concepts = raw.concepts
      .filter(
        (c: unknown) =>
          typeof c === "object" &&
          c !== null &&
          typeof (c as Record<string, unknown>).name === "string"
      )
      .map((c: unknown) => {
        const obj = c as Record<string, unknown>;
        return {
          name: String(obj.name),
          explanation:
            typeof obj.explanation === "string" ? String(obj.explanation) : "",
          importance: validateImportance(obj.importance),
          difficulty: validateDifficulty(obj.difficulty),
          learningType: validateLearningType(obj.learningType),
          prerequisites: safeStringArray(obj.prerequisites),
          relatedConcepts: safeStringArray(obj.relatedConcepts),
          examples: safeStringArray(obj.examples),
        };
      });
  }

  if (Array.isArray(raw.relationships)) {
    knowledge.relationships = raw.relationships
      .filter(
        (r: unknown) =>
          typeof r === "object" &&
          r !== null &&
          typeof (r as Record<string, unknown>).from === "string" &&
          typeof (r as Record<string, unknown>).to === "string"
      )
      .map((r: unknown) => {
        const obj = r as Record<string, unknown>;
        return {
          type: validateRelationType(obj.type),
          from: String(obj.from),
          to: String(obj.to),
          description:
            typeof obj.description === "string" ? String(obj.description) : "",
        };
      });
  }

  if (Array.isArray(raw.processes)) {
    knowledge.processes = raw.processes
      .filter(
        (p: unknown) =>
          typeof p === "object" &&
          p !== null &&
          typeof (p as Record<string, unknown>).name === "string"
      )
      .map((p: unknown) => {
        const obj = p as Record<string, unknown>;
        return {
          name: String(obj.name),
          purpose: typeof obj.purpose === "string" ? String(obj.purpose) : "",
          steps: safeStringArray(obj.steps),
          result: typeof obj.result === "string" ? String(obj.result) : "",
        };
      });
  }

  if (Array.isArray(raw.examples)) {
    knowledge.examples = raw.examples
      .filter(
        (e: unknown) =>
          typeof e === "object" &&
          e !== null &&
          typeof (e as Record<string, unknown>).concept === "string"
      )
      .map((e: unknown) => {
        const obj = e as Record<string, unknown>;
        return {
          concept: String(obj.concept),
          example: typeof obj.example === "string" ? String(obj.example) : "",
          explanation:
            typeof obj.explanation === "string" ? String(obj.explanation) : "",
        };
      });
  }

  if (Array.isArray(raw.people)) {
    knowledge.people = raw.people
      .filter(
        (p: unknown) =>
          typeof p === "object" &&
          p !== null &&
          typeof (p as Record<string, unknown>).name === "string"
      )
      .map((p: unknown) => {
        const obj = p as Record<string, unknown>;
        return {
          name: String(obj.name),
          contribution:
            typeof obj.contribution === "string"
              ? String(obj.contribution)
              : "",
          importance: validateImportance(obj.importance),
        };
      });
  }

  if (Array.isArray(raw.questions)) {
    knowledge.questions = raw.questions
      .filter(
        (q: unknown) =>
          typeof q === "object" &&
          q !== null &&
          typeof (q as Record<string, unknown>).question === "string"
      )
      .map((q: unknown) => {
        const obj = q as Record<string, unknown>;
        return {
          question: String(obj.question),
          answer:
            typeof obj.answer === "string" ? String(obj.answer) : undefined,
          concept: typeof obj.concept === "string" ? String(obj.concept) : "",
        };
      });
  }

  if (Array.isArray(raw.commonMistakes)) {
    knowledge.commonMistakes = raw.commonMistakes
      .filter(
        (m: unknown) =>
          typeof m === "object" &&
          m !== null &&
          typeof (m as Record<string, unknown>).concept === "string"
      )
      .map((m: unknown) => {
        const obj = m as Record<string, unknown>;
        return {
          concept: String(obj.concept),
          mistake: typeof obj.mistake === "string" ? String(obj.mistake) : "",
          correction:
            typeof obj.correction === "string" ? String(obj.correction) : "",
        };
      });
  }

  return knowledge;
}

function validateImportance(
  val: unknown
): "critical" | "important" | "supporting" {
  if (val === "critical" || val === "important" || val === "supporting")
    return val;
  return "important";
}

function validateDifficulty(
  val: unknown
): "basic" | "intermediate" | "advanced" {
  if (val === "basic" || val === "intermediate" || val === "advanced")
    return val;
  return "intermediate";
}

function validateLearningType(
  val: unknown
): "memorize" | "understand" | "apply" | "calculate" {
  if (
    val === "memorize" ||
    val === "understand" ||
    val === "apply" ||
    val === "calculate"
  )
    return val;
  return "understand";
}

function validateRelationType(
  val: unknown
): "cause_effect" | "comparison" | "classification" | "dependency" {
  if (
    val === "cause_effect" ||
    val === "comparison" ||
    val === "classification" ||
    val === "dependency"
  )
    return val;
  return "classification";
}

function safeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((v: unknown) => typeof v === "string").map(String);
}

export interface KnowledgeResult {
  success: boolean;
  knowledge?: DocumentKnowledge;
  error?: string;
}

export async function extractDocumentKnowledge(
  sourceText: string,
  filename: string
): Promise<KnowledgeResult> {
  const start = Date.now();
  logAIEvent({
    feature: "Knowledge Extraction",
    stage: "Start",
    message: "Extracting document knowledge",
  });

  const input = cap(sourceText);
  if (!input) return { success: false, error: "No source text." };

  const { data, usedFallback } = await withRetry(
    async () => {
      const prompt = buildKnowledgeExtractionPrompt(input, filename);
      const orchestrator = getOrchestrator();
      const response = await withTimeout(
        orchestrator.complete({
          systemPrompt: prompt.system,
          userPrompt: prompt.user,
          maxTokens: 4096,
          label: "knowledge-extraction",
        }),
        TIMEOUT_MS,
        "KnowledgeExtraction"
      );
      const parsed = parseJSON(response.text);
      if (!parsed.ok) throw new Error("Parse failed");
      const raw = parsed.data as Record<string, unknown>;
      const knowledge = validateKnowledge(raw);

      if (knowledge.terms.length === 0 && knowledge.concepts.length === 0) {
        throw new Error("No knowledge extracted");
      }

      knowledge.metadata.wordCount = input.split(/\s+/).length;
      knowledge.extractedAt = new Date().toISOString();

      return knowledge;
    },
    {
      retries: 1,
      fallback: emptyKnowledge,
      label: "KnowledgeExtraction",
    }
  );

  const elapsed = Date.now() - start;

  if (
    usedFallback ||
    !data ||
    (data.terms.length === 0 && data.concepts.length === 0)
  ) {
    logError("Knowledge Extraction", "Failed", { durationMs: elapsed });
    return { success: false, error: "Could not extract document knowledge." };
  }

  logAIEvent({
    feature: "Knowledge Extraction",
    stage: "Complete",
    message: `Extracted ${data.terms.length} terms, ${data.concepts.length} concepts, ${data.headings.length} headings`,
    durationMs: elapsed,
    details: {
      terms: data.terms.length,
      concepts: data.concepts.length,
      headings: data.headings.length,
      relationships: data.relationships.length,
      processes: data.processes.length,
      people: data.people.length,
    },
  });

  return { success: true, knowledge: data };
}
