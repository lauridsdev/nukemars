import type { AskRequest, AskResponse, Language, Source } from "./types";

// Client for the retrieval agent (docs/api-contracts.md, section 1).
// Set NEXT_PUBLIC_RETRIEVAL_AGENT_URL to talk to the real service.
// Without it, or if the service is not reachable, a small built-in mock answers
// for the demo use case (vignette) only.

const BASE = process.env.NEXT_PUBLIC_RETRIEVAL_AGENT_URL?.replace(/\/$/, "");

export async function ask(req: AskRequest): Promise<AskResponse> {
  if (BASE) {
    let res: Response | null = null;
    try {
      res = await fetch(`${BASE}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
    } catch {
      console.warn(`[retrieval] ${BASE} not reachable, using the built-in mock`);
    }
    if (res) {
      if (!res.ok) throw new Error(`retrieval ${res.status}`);
      return (await res.json()) as AskResponse;
    }
  }
  await new Promise((r) => setTimeout(r, 900));
  return mockAsk(req);
}

// ---------- Mock (demo only) ----------
// Facts and dates come from mazed-integration/flows/vignette.md. Update both together.

const VIGNETTE_SOURCES: Source[] = [
  {
    title: "Vignette für Fahrzeuge bis 3,5 t (oesterreich.gv.at)",
    url: "https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html",
    excerpt:
      "Digital only from vignette year 2027; vignette is tied to the plate; 18-day rule for online annual and 2-month vignettes (page last updated 01.01.2026).",
    retrieved_at: "2026-12-18",
  },
  {
    title: "Digitale Vignette (ASFINAG-Mautshop)",
    url: "https://shop.asfinag.at/de/maut-produkte/digitale-vignette/",
    excerpt: "Car prices: 1 day € 9.60, 10 days € 12.80, 2 months € 32.00, 1 year € 106.80.",
    retrieved_at: "2026-12-18",
  },
];

const VIGNETTE_ANSWER: Record<Language, string> = {
  en: `To drive on Austrian motorways and expressways with a vehicle up to 3.5 t, you need a vignette. From vignette year 2027 there is only the **digital vignette**. It is linked to your number plate. [1]

**Car prices** (ASFINAG shop, checked on 18.12.2026) [2]
- 1 day: € 9.60
- 10 days: € 12.80
- 2 months: € 32.00
- 1 year: € 106.80

**Watch out:** if you buy a 2-month or annual vignette online, it is valid at the earliest **18 days** after purchase (right of withdrawal). For a trip in the next few days, pick the 1-day or 10-day vignette. [1]

**Steps in the shop** (no login needed)
1. Choose your vehicle.
2. Pick your vignette.
3. Check your cart.
4. Type your plate number twice and pick the start date.
5. Type your email and choose how to pay.
6. Check everything. Then you decide whether to order.

Type your plate exactly right: driving with a wrong plate counts as an administrative offence. [1]`,
  de: `Für Autobahnen und Schnellstraßen in Österreich brauchst du mit einem Fahrzeug bis 3,5 t eine Vignette. Ab dem Vignettenjahr 2027 gibt es nur noch die **digitale Vignette**. Sie hängt an deinem Kennzeichen. [1]

**Preise Pkw** (ASFINAG-Shop, Stand 18.12.2026) [2]
- 1 Tag: € 9,60
- 10 Tage: € 12,80
- 2 Monate: € 32,00
- 1 Jahr: € 106,80

**Achtung:** Kaufst du eine 2-Monats- oder Jahresvignette online, gilt sie frühestens **18 Tage** nach dem Kauf (Rücktrittsrecht). Für eine Fahrt in den nächsten Tagen: 1-Tages- oder 10-Tages-Vignette. [1]

**Schritte im Shop** (kein Login nötig)
1. Fahrzeug wählen.
2. Vignette wählen.
3. Warenkorb prüfen.
4. Kennzeichen zweimal eintippen, Startdatum wählen.
5. E-Mail eintippen, Zahlungsmittel wählen.
6. Alles prüfen. Dann entscheidest du, ob du bestellst.

Tipp das Kennzeichen genau richtig: Mit falschem Kennzeichen zu fahren ist eine Verwaltungsübertretung. [1]`,
};

const VIGNETTE_WORDS = ["vignette", "vignetten", "pickerl", "maut", "autobahn", "motorway", "highway", "toll", "asfinag"];

export function mockAsk({ question, language }: AskRequest): AskResponse {
  const q = question.toLowerCase();
  if (VIGNETTE_WORDS.some((w) => q.includes(w))) {
    return {
      answer: VIGNETTE_ANSWER[language],
      sources: VIGNETTE_SOURCES,
      use_case: "vignette",
      next_step: {
        label: language === "de" ? "Vignette im ASFINAG-Shop kaufen" : "Buy the vignette in the ASFINAG shop",
        target_url: "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
        requires_id_austria: false,
        quest_available: true,
      },
      confidence: 0.9,
    };
  }
  return {
    answer:
      language === "de"
        ? "Dazu habe ich keine verlässliche Quelle gefunden."
        : "I couldn't find a reliable source for that.",
    sources: [],
    use_case: null,
    next_step: null,
    confidence: 0,
  };
}
