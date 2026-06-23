import type { DocumentKnowledge } from "./knowledge-types";
import type { Flashcard, StudyGuideSection } from "../ai-types";

export function knowledgeToFlashcards(knowledge: DocumentKnowledge): Flashcard[] {
  const cards: Flashcard[] = [];

  for (const term of knowledge.terms) {
    const relatedMistake = knowledge.commonMistakes.find(
      (m) => m.concept.toLowerCase() === term.term.toLowerCase()
    );
    cards.push({
      term: term.term,
      definition: term.definition,
      difficulty: term.difficulty === "basic" ? "basic" : term.difficulty === "advanced" ? "advanced" : "intermediate",
      commonMistake: relatedMistake?.mistake,
    });
  }

  for (const concept of knowledge.concepts) {
    if (cards.some((c) => c.term.toLowerCase() === concept.name.toLowerCase())) continue;

    const relatedExample = knowledge.examples.find(
      (e) => e.concept.toLowerCase() === concept.name.toLowerCase()
    );
    const relatedMistake = knowledge.commonMistakes.find(
      (m) => m.concept.toLowerCase() === concept.name.toLowerCase()
    );

    cards.push({
      term: concept.name,
      definition: concept.explanation,
      category: concept.learningType,
      difficulty: concept.difficulty === "basic" ? "basic" : concept.difficulty === "advanced" ? "advanced" : "intermediate",
      example: relatedExample?.example,
      commonMistake: relatedMistake?.mistake,
    });
  }

  return cards;
}

export function knowledgeToSummary(knowledge: DocumentKnowledge): string {
  const parts: string[] = [];

  if (knowledge.metadata.subject) {
    parts.push(
      `This material covers ${knowledge.metadata.subject}. It contains ${knowledge.concepts.length} major concepts and ${knowledge.terms.length} key terms.`
    );
  }

  const critical = knowledge.concepts.filter(
    (c) => c.importance === "critical"
  );
  const important = knowledge.concepts.filter(
    (c) => c.importance === "important"
  );

  if (critical.length > 0) {
    parts.push(critical.map((c) => `${c.name}: ${c.explanation}`).join(" "));
  }

  if (important.length > 0) {
    parts.push(important.map((c) => `${c.name}: ${c.explanation}`).join(" "));
  }

  if (knowledge.people.length > 0) {
    parts.push(
      "Key figures mentioned include " +
        knowledge.people
          .map((p) => `${p.name} (${p.contribution})`)
          .join(", ") +
        "."
    );
  }

  if (knowledge.relationships.length > 0) {
    const relSummary = knowledge.relationships
      .slice(0, 5)
      .map((r) => `${r.from} ${r.type.replaceAll("_", " ")} ${r.to}`)
      .join("; ");
    parts.push(`Key relationships: ${relSummary}.`);
  }

  return parts.join("\n\n");
}

export function knowledgeToSections(
  knowledge: DocumentKnowledge
): StudyGuideSection[] {
  const sections: StudyGuideSection[] = [];

  for (const concept of knowledge.concepts) {
    let content = concept.explanation;

    const relatedExamples = knowledge.examples.filter(
      (e) => e.concept.toLowerCase() === concept.name.toLowerCase()
    );
    if (relatedExamples.length > 0) {
      content +=
        "\n\nExamples:\n" +
        relatedExamples.map((e) => `• ${e.example}`).join("\n");
    }

    const relatedMistakes = knowledge.commonMistakes.filter(
      (m) => m.concept.toLowerCase() === concept.name.toLowerCase()
    );
    if (relatedMistakes.length > 0) {
      content +=
        "\n\nCommon mistakes:\n" +
        relatedMistakes
          .map((m) => `• ${m.mistake} → ${m.correction}`)
          .join("\n");
    }

    if (concept.prerequisites.length > 0) {
      content += `\n\nPrerequisites: ${concept.prerequisites.join(", ")}`;
    }

    if (concept.relatedConcepts.length > 0) {
      content += `\n\nRelated concepts: ${concept.relatedConcepts.join(", ")}`;
    }

    sections.push({ title: concept.name, content });
  }

  return sections;
}
