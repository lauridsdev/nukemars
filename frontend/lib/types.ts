export type Source = {
  title: string;
  url: string;
  excerpt: string;
  retrieved_at?: string;
};

export type NextStep = {
  label: string;
  target_url: string;
  requires_id_austria: boolean;
  quest_available: boolean;
};

export const QUEST_LEVELS: Record<string, number> = {
  vignette: 6,
};

export type AskResponse = {
  answer: string;
  sources: Source[];
  use_case: string;
  next_step: NextStep | null;
  confidence: number;
};

export type Turn = {
  question: string;
  response: AskResponse;
};
