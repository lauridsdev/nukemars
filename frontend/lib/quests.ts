import type { Language } from "./types";

// Display data for the quest card, per use case returned by POST /ask.
// The playable quest (selectors, checks) lives in mazed-integration/quests/<use_case>.json.

type L10n = Record<Language, string>;

export interface QuestMeta {
  id: string;
  title: L10n;
  levels: { id: string; title: L10n; boss?: boolean }[];
  /** Binding button the quest never targets (contract: finish.stop_before) */
  stop_before?: string;
}

const QUESTS: Record<string, QuestMeta> = {
  vignette: {
    id: "vignette",
    title: { en: "Digital vignette", de: "Digitale Vignette" },
    stop_before: "Zahlungspflichtig bestellen",
    levels: [
      { id: "vehicle", title: { en: "Choose your vehicle", de: "Fahrzeug wählen" } },
      { id: "product", title: { en: "Pick your vignette", de: "Vignette wählen" } },
      { id: "cart", title: { en: "Check your cart", de: "Warenkorb prüfen" } },
      { id: "plate", title: { en: "Your plate number", de: "Dein Kennzeichen" }, boss: true },
      { id: "email", title: { en: "Your email", de: "Deine E-Mail" } },
      { id: "review", title: { en: "Final check", de: "Letzter Check" } },
    ],
  },
};

export function questById(id: string | null | undefined): QuestMeta | undefined {
  return id ? QUESTS[id] : undefined;
}
