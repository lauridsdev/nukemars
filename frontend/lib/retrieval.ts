import type { AskRequest, AskResponse } from "./types";

// Client for the retrieval agent (docs/api-contracts.md, section 1).
// Set NEXT_PUBLIC_RETRIEVAL_AGENT_URL to talk to the real service.
// Without it, or if the service is not reachable, the demo answer below is returned.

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
      console.warn(`[retrieval] ${BASE} not reachable, using the demo answer`);
    }
    if (res) {
      if (!res.ok) throw new Error(`retrieval ${res.status}`);
      return (await res.json()) as AskResponse;
    }
  }
  await new Promise((r) => setTimeout(r, 250));
  return DEMO_ANSWER;
}

// ---------- Demo answer ----------
// One fixed answer for the demo question "How do I buy a vignette?". No LLM.
// Facts from mazed-integration/flows/vignette.md (ASFINAG shop, checked on 18.12.2026).

export const DEMO_ANSWER: AskResponse = {
  answer: `To drive on Austrian motorways and expressways, you need a vignette. Since vignette year 2027 there is only the **digital vignette**. It is tied to your number plate, so there is no sticker anymore. [1]

**Prices for a car** (ASFINAG shop, checked on 18.12.2026) [2]
- 1 day: € 9.60
- 10 days: € 12.80
- 2 months: € 32.00
- 1 year: € 106.80

**Trap ahead:** bought online, the 2-month and annual vignettes are valid at the earliest **18 days** after purchase. For a short trip, take the 1-day or 10-day vignette. [1]

**How to buy it** (as a guest, no login) [3]
1. Choose your vehicle.
2. Pick your vignette.
3. Check your cart.
4. Type your plate number twice and pick the start date.
5. Type your email and choose how to pay.
6. Check everything. The order button is yours to click.

**Boss fight:** your plate number. Type it exactly as on the car. A wrong plate counts as an administrative offence. [1]`,
  sources: [
    {
      title: "Vignette für Fahrzeuge bis 3,5 t",
      url: "https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html",
      excerpt: "Digital vignette only, tied to the plate. 18-day rule for online annual and 2-month vignettes.",
      retrieved_at: "2026-12-18",
    },
    {
      title: "Digitale Vignette: Preise",
      url: "https://shop.asfinag.at/de/maut-produkte/digitale-vignette/?type=car",
      excerpt: "Car: 1 day € 9.60, 10 days € 12.80, 2 months € 32.00, 1 year € 106.80.",
      retrieved_at: "2026-12-18",
    },
    {
      title: "ASFINAG-Mautshop: Fahrzeugtyp wählen",
      url: "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
      excerpt: "Buy as a guest, no account needed.",
      retrieved_at: "2026-12-18",
    },
  ],
  use_case: "vignette",
  next_step: {
    label: "Buy the vignette in the ASFINAG shop",
    target_url: "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
    requires_id_austria: false,
    quest_available: true,
  },
  confidence: 0.92,
};
