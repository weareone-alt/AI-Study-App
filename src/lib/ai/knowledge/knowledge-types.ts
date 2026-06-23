export type ImportanceLevel = "critical" | "important" | "supporting";
export type DifficultyLevel = "basic" | "intermediate" | "advanced";
export type LearningType = "memorize" | "understand" | "apply" | "calculate";

export type DocumentType =
  | "textbook"
  | "lecture_notes"
  | "research_paper"
  | "exam"
  | "worksheet"
  | "presentation"
  | "article"
  | "study_guide"
  | "other";

export interface DocumentMetadata {
  title: string;
  subject: string;
  language: string;
  pageCount: number;
  wordCount: number;
  documentType?: DocumentType;
  keywords?: string[];
}

export interface DocumentHeading {
  text: string;
  level: number;
  parentHeading?: string;
}

export interface ExtractedTerm {
  term: string;
  definition: string;
  importance: ImportanceLevel;
  difficulty: DifficultyLevel;
  relatedTerms: string[];
}

export interface ExtractedConcept {
  name: string;
  explanation: string;
  importance: ImportanceLevel;
  difficulty: DifficultyLevel;
  learningType: LearningType;
  prerequisites: string[];
  relatedConcepts: string[];
  examples: string[];
}

export interface ExtractedRelationship {
  type: "cause_effect" | "comparison" | "classification" | "dependency" | "sequence";
  from: string;
  to: string;
  description: string;
}

export interface ExtractedProcess {
  name: string;
  purpose: string;
  steps: string[];
  result: string;
}

export interface ExtractedExample {
  concept: string;
  example: string;
  explanation: string;
}

export interface ExtractedPerson {
  name: string;
  contribution: string;
  importance: ImportanceLevel;
}

export interface ExtractedQuestion {
  question: string;
  answer?: string;
  concept: string;
}

export interface CommonMistake {
  concept: string;
  mistake: string;
  correction: string;
}

export interface DocumentKnowledge {
  metadata: DocumentMetadata;
  headings: DocumentHeading[];
  terms: ExtractedTerm[];
  concepts: ExtractedConcept[];
  relationships: ExtractedRelationship[];
  processes: ExtractedProcess[];
  examples: ExtractedExample[];
  people: ExtractedPerson[];
  questions: ExtractedQuestion[];
  commonMistakes: CommonMistake[];
  extractedAt: string;
}
