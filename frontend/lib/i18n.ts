import type { Language } from "./types";

// UI copy. English is the demo language (Percept-1 beta speaks English only).
// German is prepared. Keep sentences short and plain.

const en = {
  skip: "Skip to main content",
  lang_toggle: "Deutsch",
  lang_toggle_label: "Switch language to German",
  hero: {
    title: "Servus, Österreich.",
    sub: "Whatever the Amt wants from you: ask here. We turn the form into a quest. You do the clicking, we cheer.",
    label: "What do you need to get done?",
    placeholder: "Describe what you need…",
    followup: "Ask a follow-up…",
    submit: "Ask",
    try: "Try:",
    new_chat: "New question",
  },
  examples: [
    "I moved. How do I register my new address?",
    "How do I renew my passport?",
    "How do I book a wedding date in Vienna?",
    "How do I buy the digital vignette?",
  ],
  footer: "Independent project. Not affiliated with the Republic of Austria or any authority. No legal advice.",
  guide: {
    loading: ["Waking up the Amtsschimmel…", "Looking for the right stamp…", "Reading the small print for you…"],
    sources: "Sources",
    retrieved: "checked",
    error: "Something went wrong. Try again in a moment.",
  },
  quest: {
    unlocked: "Quest unlocked",
    stats: (levels: number) => `${levels} levels · 1 boss · 0 timers`,
    rank_now: "You start as",
    rank_goal: "You finish as",
    ranks: ["Applicant", "Form whisperer", "Stamp collector", "Queue survivor", "Paragraph tamer", "Amtsweg ace", "Bureaucracy legend"],
    boss: "Boss",
    hidden: "Hidden until you get there",
    finish: "The last click is yours",
    start: "Start quest",
    opens: "Opens the official site in a new tab.",
    login_free: "No login needed.",
    login_needed: "You'll need ID Austria.",
    note: "We never fill in or click anything for you. Mazed only sees the tab you share.",
    started: "Quest started! Switch to the new tab.",
  },
};

export type Dict = typeof en;

const de: Dict = {
  skip: "Zum Inhalt springen",
  lang_toggle: "English",
  lang_toggle_label: "Sprache auf Englisch umstellen",
  hero: {
    title: "Servus, Österreich.",
    sub: "Was auch immer das Amt von dir will: Frag hier. Wir machen aus dem Formular eine Quest. Du klickst, wir jubeln.",
    label: "Was musst du erledigen?",
    placeholder: "Beschreib, was du brauchst…",
    followup: "Noch eine Frage…",
    submit: "Fragen",
    try: "Zum Beispiel:",
    new_chat: "Neue Frage",
  },
  examples: [
    "Ich bin umgezogen. Wie melde ich mich um?",
    "Wie verlängere ich meinen Reisepass?",
    "Wie buche ich einen Hochzeitstermin in Wien?",
    "Wie kaufe ich die digitale Vignette?",
  ],
  footer: "Unabhängiges Projekt. Nicht verbunden mit der Republik Österreich oder einer Behörde. Keine Rechtsberatung.",
  guide: {
    loading: ["Wir wecken den Amtsschimmel…", "Wir suchen den richtigen Stempel…", "Wir lesen das Kleingedruckte für dich…"],
    sources: "Quellen",
    retrieved: "geprüft",
    error: "Da ist etwas schiefgegangen. Versuch es gleich nochmal.",
  },
  quest: {
    unlocked: "Quest freigeschaltet",
    stats: (levels) => `${levels} Levels · 1 Boss · 0 Timer`,
    rank_now: "Du startest als",
    rank_goal: "Du endest als",
    ranks: ["Antragsteller:in", "Formular-Flüsterer", "Stempel-Sammler:in", "Warteschlangen-Profi", "Paragraphen-Bändiger:in", "Amtsweg-Ass", "Bürokratie-Legende"],
    boss: "Boss",
    hidden: "Verborgen, bis du dort bist",
    finish: "Der letzte Klick gehört dir",
    start: "Quest starten",
    opens: "Öffnet die offizielle Seite in einem neuen Tab.",
    login_free: "Kein Login nötig.",
    login_needed: "Du brauchst ID Austria.",
    note: "Wir füllen nichts aus und klicken nichts für dich. Mazed sieht nur den Tab, den du teilst.",
    started: "Quest gestartet! Wechsle in den neuen Tab.",
  },
};

export const DICTS: Record<Language, Dict> = { en, de };
