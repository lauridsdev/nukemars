import type { AskResponse } from "@/lib/types";

// Fixed demo answer. No LLM: every question gets this vignette answer.
// Facts: mazed-integration/flows/vignette.md (ASFINAG shop, checked on 18.12.2026).
// Switch to the real retrieval agent with ASK_MODE=live (see app/api/ask/route.ts).

const GV =
  "https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html";
const PRICES = "https://shop.asfinag.at/de/maut-produkte/digitale-vignette/?type=car";
const SHOP = "https://shop.asfinag.at/de/fahrzeugtypauswahl/";

export const DEMO_ANSWER: AskResponse = {
  answer: `To drive on Austrian motorways and expressways, you need a vignette. Since vignette year 2027 there is only the **digital vignette**. It is tied to your number plate, so there is no sticker anymore ([oesterreich.gv.at](${GV})).

**Prices for a car** (ASFINAG shop, as of 18.12.2026, [source](${PRICES})):

- 1 day: € 9.60
- 10 days: € 12.80
- 2 months: € 32.00
- 1 year: € 106.80

**Trap ahead:** bought online, the 2-month and annual vignettes are valid at the earliest **18 days** after purchase. For a short trip, take the 1-day or 10-day vignette ([oesterreich.gv.at](${GV})).

**How to buy it** in the [ASFINAG shop](${SHOP}), as a guest, no login:

- Choose your vehicle.
- Pick your vignette.
- Check your cart.
- Type your plate number twice and pick the start date.
- Type your email and choose how to pay.
- Check everything. The order button is yours to click.

**Boss fight:** your plate number. Type it exactly as on the car. A wrong plate counts as an administrative offence.`,
  sources: [
    {
      title: "Vignette für Fahrzeuge bis 3,5 t (oesterreich.gv.at)",
      url: GV,
      excerpt: "Digital vignette only, tied to the plate. 18-day rule for online annual and 2-month vignettes.",
      retrieved_at: "2026-12-18",
    },
    {
      title: "Digitale Vignette: Preise (ASFINAG-Mautshop)",
      url: PRICES,
      excerpt: "Car: 1 day € 9.60, 10 days € 12.80, 2 months € 32.00, 1 year € 106.80.",
      retrieved_at: "2026-12-18",
    },
    {
      title: "Fahrzeugtyp wählen (ASFINAG-Mautshop)",
      url: SHOP,
      excerpt: "Buy as a guest, no account needed.",
      retrieved_at: "2026-12-18",
    },
  ],
  use_case: "vignette",
  next_step: {
    label: "Start your journey",
    target_url: SHOP,
    requires_id_austria: false,
    quest_available: true,
  },
  confidence: 0.92,
};
