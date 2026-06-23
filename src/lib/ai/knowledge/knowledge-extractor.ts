import type { DocumentKnowledge } from "./knowledge-types";
import {
  buildKnowledgeExtractionPrompt,
  buildCloudPass2Prompt,
} from "./knowledge-prompt";
import { getOrchestrator } from "../orchestrator/ai-orchestrator";
import { parseJSON } from "../parser/json-parser";
import { withRetry } from "../safety/retry-system";
import { withTimeout } from "../safety/timeout-handler";
import { logAIEvent, logError } from "@/lib/debug";

const MAX_INPUT_LOCAL = 15_000;
const MAX_INPUT_CLOUD = 100_000;

function isLocal(): boolean {
  return (process.env.AI_PROVIDER ?? "ollama") === "ollama";
}

function getMaxInput(): number {
  return isLocal() ? MAX_INPUT_LOCAL : MAX_INPUT_CLOUD;
}

function getTimeoutMs(): number {
  return isLocal() ? 90000 : 180000;
}

function getMaxTokens(): number {
  return isLocal() ? 2048 : 4096;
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

function splitIntoChunks(text: string, maxChunkSize: number): string[] {
  if (text.length <= maxChunkSize) return [text];

  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  let current = "";

  for (const para of paragraphs) {
    if (para.length > maxChunkSize) {
      if (current.trim()) chunks.push(current.trim());
      chunks.push(para.slice(0, maxChunkSize));
      current = "";
      continue;
    }
    if (current.length + para.length + 2 > maxChunkSize && current.length > 0) {
      chunks.push(current.trim());
      current = para;
    } else {
      current += (current ? "\n\n" : "") + para;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  return chunks;
}

function dedupByKey<T>(items: T[], keyFn: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = keyFn(item).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function mergeKnowledge(parts: DocumentKnowledge[]): DocumentKnowledge {
  const merged = emptyKnowledge();

  for (const part of parts) {
    if (part.metadata.subject && !merged.metadata.subject) {
      merged.metadata.subject = part.metadata.subject;
    }
    if (part.metadata.title && !merged.metadata.title) {
      merged.metadata.title = part.metadata.title;
    }
    merged.headings.push(...part.headings);
    merged.terms.push(...part.terms);
    merged.concepts.push(...part.concepts);
    merged.relationships.push(...part.relationships);
    merged.processes.push(...part.processes);
    merged.examples.push(...part.examples);
    merged.people.push(...part.people);
    merged.questions.push(...part.questions);
    merged.commonMistakes.push(...part.commonMistakes);
  }

  merged.headings = dedupByKey(merged.headings, (h) => h.text);
  merged.terms = dedupByKey(merged.terms, (t) => t.term);
  merged.concepts = dedupByKey(merged.concepts, (c) => c.name);
  merged.people = dedupByKey(merged.people, (p) => p.name);
  merged.processes = dedupByKey(merged.processes, (p) => p.name);
  merged.questions = dedupByKey(merged.questions, (q) => q.question);

  merged.terms.sort((a, b) => a.term.localeCompare(b.term));

  return merged;
}

async function extractChunk(
  chunkText: string,
  filename: string,
  chunkIndex: number,
  totalChunks: number
): Promise<DocumentKnowledge> {
  const prompt = buildKnowledgeExtractionPrompt(chunkText, filename);
  const orchestrator = getOrchestrator();
  const response = await withTimeout(
    orchestrator.complete({
      systemPrompt: prompt.system,
      userPrompt: prompt.user,
      maxTokens: getMaxTokens(),
      label: `knowledge-chunk-${chunkIndex + 1}/${totalChunks}`,
    }),
    getTimeoutMs(),
    `KnowledgeChunk${chunkIndex + 1}`
  );
  const parsed = parseJSON(response.text);
  if (!parsed.ok) throw new Error(`Parse failed for chunk ${chunkIndex + 1}`);
  return validateKnowledge(parsed.data as Record<string, unknown>);
}

export async function extractDocumentKnowledge(
  sourceText: string,
  filename: string
): Promise<KnowledgeResult> {
  const start = Date.now();
  const trimmed = sourceText.trim();
  if (!trimmed) return { success: false, error: "No source text." };

  const maxInput = getMaxInput();
  const isLargeDocument = trimmed.length > maxInput;

  logAIEvent({
    feature: "Knowledge Extraction",
    stage: "Start",
    message: isLargeDocument
      ? `Chunked extraction (${Math.ceil(trimmed.length / maxInput)} chunks)`
      : "Direct extraction",
    details: { textLength: trimmed.length, maxInput, chunked: isLargeDocument },
  });

  const { data, usedFallback } = await withRetry(
    async () => {
      if (!isLargeDocument) {
        const prompt = buildKnowledgeExtractionPrompt(trimmed, filename);
        const orchestrator = getOrchestrator();
        const response = await withTimeout(
          orchestrator.complete({
            systemPrompt: prompt.system,
            userPrompt: prompt.user,
            maxTokens: getMaxTokens(),
            label: "knowledge-pass1",
          }),
          getTimeoutMs(),
          "KnowledgePass1"
        );
        const parsed = parseJSON(response.text);
        if (!parsed.ok) throw new Error("Parse failed");
        const knowledge = validateKnowledge(
          parsed.data as Record<string, unknown>
        );

        if (knowledge.terms.length === 0 && knowledge.headings.length === 0) {
          throw new Error("No knowledge extracted");
        }

        if (!isLocal()) {
          logAIEvent({
            feature: "Knowledge Extraction",
            stage: "Pass2",
            message: `Pass 1 done: ${knowledge.headings.length} headings, ${knowledge.terms.length} terms. Starting pass 2.`,
          });

          const pass2Prompt = buildCloudPass2Prompt(
            trimmed,
            knowledge.headings.map((h) => h.text),
            knowledge.terms.map((t) => t.term)
          );
          const pass2Response = await withTimeout(
            orchestrator.complete({
              systemPrompt: pass2Prompt.system,
              userPrompt: pass2Prompt.user,
              maxTokens: getMaxTokens(),
              label: "knowledge-pass2",
            }),
            getTimeoutMs(),
            "KnowledgePass2"
          );
          const pass2Parsed = parseJSON(pass2Response.text);
          if (pass2Parsed.ok) {
            const pass2Data = pass2Parsed.data as Record<string, unknown>;
            const pass2Knowledge = validateKnowledge(pass2Data);
            knowledge.concepts = pass2Knowledge.concepts;
            knowledge.relationships = pass2Knowledge.relationships;
            knowledge.processes = pass2Knowledge.processes;
            knowledge.examples = pass2Knowledge.examples;
            knowledge.commonMistakes = pass2Knowledge.commonMistakes;
          }
        }

        return knowledge;
      }

      const chunks = splitIntoChunks(trimmed, maxInput);
      const parts: DocumentKnowledge[] = [];

      for (let i = 0; i < chunks.length; i++) {
        logAIEvent({
          feature: "Knowledge Extraction",
          stage: "Chunk",
          message: `Processing chunk ${i + 1}/${chunks.length}`,
          details: {
            chunk: i + 1,
            total: chunks.length,
            size: chunks[i]!.length,
          },
        });

        const part = await extractChunk(chunks[i]!, filename, i, chunks.length);
        parts.push(part);
      }

      const merged = mergeKnowledge(parts);

      if (merged.terms.length === 0 && merged.concepts.length === 0) {
        throw new Error("No knowledge extracted from any chunk");
      }

      return merged;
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

  data.metadata.wordCount = trimmed.split(/\s+/).length;
  data.metadata.title = data.metadata.title || filename;
  data.extractedAt = new Date().toISOString();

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
      chunked: isLargeDocument,
    },
  });

  return { success: true, knowledge: data };
}
