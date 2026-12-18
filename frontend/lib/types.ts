// Shapes from docs/api-contracts.md (section 1 and 2). Keep in sync with the contract.

export type Language = "en" | "de";

export interface Source {
  title: string;
  url: string;
  excerpt: string;
  /** ISO date when the source was read, e.g. "2026-12-18" */
  retrieved_at: string;
}

export interface NextStep {
  label: string;
  target_url: string;
  requires_id_austria: boolean;
  quest_available: boolean;
}

export interface AskRequest {
  question: string;
  language: Language;
  conversation_id?: string;
}

export interface AskResponse {
  answer: string;
  sources: Source[];
  use_case: string | null;
  next_step: NextStep | null;
  confidence: number;
}

/** Frontend → Extension handoff (contract section 2). */
export interface QuestStart {
  use_case: string;
  language: Language;
  chat_summary: string;
}
