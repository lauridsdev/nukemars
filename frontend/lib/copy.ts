export type Language = "de" | "en";

export type Copy = {
  htmlLang: string;
  name: string;
  home: string;
  title: string;
  titleDot: string;
  lead: string;
  label: string;
  placeholder: string;
  tryPrefix: string;
  quoteOpen: string;
  quoteClose: string;
  tries: string[];
  submit: string;
  submitting: string;
  voice: string;
  listening: string;
  noVoice: string;
  pause: string;
  play: string;
  newQuestion: string;
  stageLabel: string;
  stages: [string, string, string];
  guideName: string;
  sources: string;
  openSource: string;
  asOf: string;
  questUnlocked: string;
  nextStep: string;
  approved: string;
  opens: string;
  idAustria: string;
  levels: string;
  extensionMissing: string;
  share: string;
  limit: string;
  ticket: string;
  ticketNote: string;
  errorGeneric: string;
  empty: string;
  languageName: string;
  researchSearch: string;
  researchReading: string;
  researchCheck: string;
  researchWrite: string;
  researchDone: string;
};

export const copy: Record<Language, Copy> = {
  de: {
    htmlLang: "de",
    name: "F* with Bureaucracy",
    home: "Zur Startseite",
    title: "Servus, Österreich",
    titleDot: ".",
    lead: "Meldezettel, Reisepass oder Vignette: Was auch immer das Amt von dir will, hier startet deine Quest.",
    label: "Beschreib, was du erledigen möchtest",
    placeholder: "Stell eine weitere Frage …",
    tryPrefix: "Probier",
    quoteOpen: "„",
    quoteClose: "“",
    tries: [
      "Brauche ich eine Vignette für die Fahrt nach Italien?",
      "Wie melde ich meinen Wohnsitz in Wien an?",
      "Wie verlängere ich meinen Reisepass?",
      "Wo kaufe ich die digitale Vignette?",
      "Wie reserviere ich einen Hochzeitstermin am Standesamt?",
    ],
    submit: "Start",
    submitting: "Suche auf den offiziellen Seiten …",
    voice: "Frage sprechen",
    listening: "Ich höre zu …",
    noVoice: "Dieses Browser-Fenster kann keine Sprache aufnehmen.",
    pause: "Animation anhalten",
    play: "Animation abspielen",
    newQuestion: "Neue Frage",
    stageLabel: "Dein Fortschritt",
    stages: ["Fragen", "Guide", "Quest"],
    guideName: "Guide",
    sources: "Quellen",
    openSource: "Quelle öffnen",
    asOf: "Stand",
    questUnlocked: "Quest freigeschaltet",
    nextStep: "Nächster Schritt",
    approved: "Genehmigt",
    opens: "Öffnet",
    idAustria: "Für diesen Online-Schritt brauchst du ID Austria.",
    levels: "Levels",
    extensionMissing:
      "Die Quest-Seitenleiste ist noch nicht installiert. Der Shop öffnet sich trotzdem in einem neuen Tab.",
    share:
      "Teile danach nur diesen Tab. Die Begleitung sieht den Tab, um dir den nächsten Schritt zu sagen. Sie liest keine Feldinhalte und tippt nichts ein. In dieser Beta spricht sie Englisch.",
    limit: "Du öffnest die Behördenseite selbst und klickst dort. Wir füllen keine Formulare aus.",
    ticket: "Nummer",
    ticketNote: "Keine Warteschlange. Du bist dran.",
    errorGeneric: "Die Antwort ist gerade nicht erreichbar. Versuch es noch einmal.",
    empty: "Schreib zuerst, was du erledigen möchtest.",
    languageName: "Deutsch",
    researchSearch: "Durchsuche offizielle Quellen",
    researchReading: "Lese",
    researchCheck: "Prüfe Preise und Daten",
    researchWrite: "Schreibe deinen Guide",
    researchDone: "{n} offizielle Quellen recherchiert",
  },
  en: {
    htmlLang: "en",
    name: "F* with Bureaucracy",
    home: "Go to start page",
    title: "Servus, Austria",
    titleDot: ".",
    lead: "Meldezettel, passport or vignette: whatever the Amt wants from you, your quest starts here.",
    label: "Describe what you need to get done",
    placeholder: "Ask a follow-up question …",
    tryPrefix: "Try",
    quoteOpen: "‘",
    quoteClose: "’",
    tries: [
      "Do I need a vignette to drive to Italy?",
      "How do I register my new address in Vienna?",
      "How do I renew my Austrian passport?",
      "Where do I buy a digital vignette?",
      "How do I book a wedding date at the Standesamt?",
    ],
    submit: "Start",
    submitting: "Searching the official pages …",
    voice: "Speak your question",
    listening: "Listening …",
    noVoice: "This browser window cannot record speech.",
    pause: "Pause animation",
    play: "Play animation",
    newQuestion: "New question",
    stageLabel: "Your progress",
    stages: ["Ask", "Guide", "Quest"],
    guideName: "Guide",
    sources: "Sources",
    openSource: "Open source",
    asOf: "As of",
    questUnlocked: "Quest unlocked",
    nextStep: "Next step",
    approved: "Approved",
    opens: "Opens",
    idAustria: "This online step needs ID Austria.",
    levels: "levels",
    extensionMissing:
      "The quest sidebar is not installed yet. The shop still opens in a new tab.",
    share:
      "Afterwards, share only that tab. The guide sees the tab so it can tell you the next step. It does not read what you type, and it does not type for you. In this beta it speaks English.",
    limit: "You open the official page yourself and click there. We do not fill in forms.",
    ticket: "Ticket",
    ticketNote: "No queue. You're next.",
    errorGeneric: "The answer is unavailable right now. Try again.",
    empty: "Write what you need to get done first.",
    languageName: "English",
    researchSearch: "Searching official sources",
    researchReading: "Reading",
    researchCheck: "Checking prices and dates",
    researchWrite: "Writing your guide",
    researchDone: "Researched {n} official sources",
  },
};
