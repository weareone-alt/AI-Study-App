import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";

export function buildQuizContext(
  sourceText: string,
  knowledge?: DocumentKnowledge
): string {
  if (!knowledge || (knowledge.concepts.length === 0 && knowledge.terms.length === 0)) return sourceText;

  const parts: string[] = [sourceText, "\n\n---"];

  if (knowledge.concepts.length > 0) {
    const conceptList = knowledge.concepts
      .map((c) => `- ${c.name} [${c.importance}]: ${c.explanation}`)
      .join("\n");
    parts.push(`\nKEY CONCEPTS (create questions about these):\n${conceptList}`);
  }

  if (knowledge.terms.length > 0) {
    const termList = knowledge.terms
      .slice(0, 25)
      .map((t) => `- ${t.term}: ${t.definition}`)
      .join("\n");
    parts.push(`\nKEY TERMS:\n${termList}`);
  }

  if (knowledge.relationships.length > 0) {
    const rels = knowledge.relationships
      .slice(0, 10)
      .map((r) => `- ${r.from} ${r.type.replaceAll("_", " ")} ${r.to}`)
      .join("\n");
    parts.push(`\nRELATIONSHIPS (create comparison/cause-effect questions):\n${rels}`);
  }

  if (knowledge.commonMistakes.length > 0) {
    const mistakes = knowledge.commonMistakes
      .slice(0, 10)
      .map((m) => `- ${m.concept}: Students often think "${m.mistake}" but actually "${m.correction}"`)
      .join("\n");
    parts.push(`\nCOMMON MISTAKES (create tricky questions that test these):\n${mistakes}`);
  }

  if (knowledge.processes.length > 0) {
    const procs = knowledge.processes
      .slice(0, 5)
      .map((p) => `- ${p.name}: ${p.steps.join(" → ")}`)
      .join("\n");
    parts.push(`\nPROCESSES (test step ordering and understanding):\n${procs}`);
  }

  return parts.join("");
}
