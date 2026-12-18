export type Language = "de" | "en";

export type Copy = {
  htmlLang: string;
  name: string;
  independent: string;
  title: string;
  lead: string;
  label: string;
  placeholder: string;
  submit: string;
  submitting: string;
  voice: string;
  listening: string;
  noVoice: string;
  examplesLabel: string;
  examples: string[];
  sources: string;
  openSource: string;
  asOf: string;
  idAustria: string;
  levels: string;
  extensionMissing: string;
  share: string;
  limit: string;
  errorGeneric: string;
  empty: string;
  languageName: string;
};

export const copy: Record<Language, Copy> = {
  de: {
    htmlLang: "de",
    name: "NukeMars",
    independent: "Unabhängiges Projekt. Keine Website der Republik Österreich.",
    title: "Was möchtest du erledigen?",
    lead: "Beschreib den Amtsweg in einem Satz. Du bekommst einen kurzen Guide mit Quellen und kannst die Quest auf der offiziellen Seite starten.",
    label: "Deine Frage",
    placeholder: "Was möchtest du erledigen?",
    submit: "Frage stellen",
    submitting: "Suche auf den offiziellen Seiten …",
    voice: "Sprache",
    listening: "Ich höre zu …",
    noVoice: "Dieses Browser-Fenster kann keine Sprache aufnehmen.",
    examplesLabel: "Beispiele",
    examples: [
      "Ich fahre im Jänner nach Italien. Brauche ich eine Vignette?",
      "Wo kaufe ich eine digitale Vignette?",
      "Gilt eine Jahresvignette sofort?",
    ],
    sources: "Quellen",
    openSource: "Quelle öffnen",
    asOf: "Stand",
    idAustria: "Für diesen Online-Schritt brauchst du ID Austria.",
    levels: "Levels",
    extensionMissing:
      "Die Quest-Seitenleiste ist noch nicht installiert. Der Shop öffnet sich trotzdem in einem neuen Tab.",
    share:
      "Teile danach nur diesen Tab. Die Begleitung sieht den Tab, um dir den nächsten Schritt zu sagen. Sie liest keine Feldinhalte und tippt nichts ein. In dieser Beta spricht sie Englisch.",
    limit: "Du öffnest die Behördenseite selbst und klickst dort. Wir füllen keine Formulare aus.",
    errorGeneric: "Die Antwort ist gerade nicht erreichbar. Versuch es noch einmal.",
    empty: "Schreib zuerst, was du erledigen möchtest.",
    languageName: "Deutsch",
  },
  en: {
    htmlLang: "en",
    name: "NukeMars",
    independent: "Independent project. Not a website of the Republic of Austria.",
    title: "What do you need to get done?",
    lead: "Describe the task in one sentence. You get a short guide with sources, then you can start the quest on the official page.",
    label: "Your question",
    placeholder: "What do you need to get done?",
    submit: "Ask",
    submitting: "Searching the official pages …",
    voice: "Voice",
    listening: "Listening …",
    noVoice: "This browser window cannot record speech.",
    examplesLabel: "Examples",
    examples: [
      "I'm driving to Italy in January. Do I need a vignette?",
      "Where do I buy a digital vignette?",
      "Does an annual vignette start right away?",
    ],
    sources: "Sources",
    openSource: "Open source",
    asOf: "As of",
    idAustria: "This online step needs ID Austria.",
    levels: "levels",
    extensionMissing:
      "The quest sidebar is not installed yet. The shop still opens in a new tab.",
    share:
      "Afterwards, share only that tab. The guide sees the tab so it can tell you the next step. It does not read what you type, and it does not type for you. In this beta it speaks English.",
    limit: "You open the official page yourself and click there. We do not fill in forms.",
    errorGeneric: "The answer is unavailable right now. Try again.",
    empty: "Write what you need to get done first.",
    languageName: "English",
  },
};
