"use client";

import { useEffect, useState } from "react";
import type { Language, Source } from "@/lib/types";
import { Sprite } from "./pixel-art";

// Shows the "research" before an answer: search, read each source, check dates, write.
// The steps are built from the sources in the /ask response, so it works with the mock
// and with the real retrieval agent alike. Purely visual.

type Step = { label: string; source?: Source };

const COPY = {
  en: {
    search: "Searching official sources",
    reading: "Reading",
    check: "Checking prices and dates",
    write: "Writing your guide",
    none: "No official source found",
    done: (n: number) => `Researched ${n} official ${n === 1 ? "source" : "sources"}`,
  },
  de: {
    search: "Durchsuche offizielle Quellen",
    reading: "Lese",
    check: "Prüfe Preise und Daten",
    write: "Schreibe deinen Guide",
    none: "Keine offizielle Quelle gefunden",
    done: (n: number) => `${n} offizielle ${n === 1 ? "Quelle" : "Quellen"} recherchiert`,
  },
};

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function buildSteps(sources: Source[], lang: Language): Step[] {
  const c = COPY[lang];
  if (sources.length === 0) return [{ label: c.search }, { label: c.none }];
  return [
    { label: c.search },
    ...sources.map((s) => ({ label: `${c.reading} ${host(s.url)}`, source: s })),
    { label: c.check },
    { label: c.write },
  ];
}

const STEP_MS = 850;

export function ResearchTrace({
  sources,
  lang,
  onDone,
}: {
  sources: Source[];
  lang: Language;
  onDone: () => void;
}) {
  const steps = buildSteps(sources, lang);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(true);
  const finished = active >= steps.length;

  useEffect(() => {
    if (finished) {
      const id = setTimeout(() => {
        setOpen(false);
        onDone();
      }, 250);
      return () => clearTimeout(id);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setActive((n) => n + 1), reduce ? 120 : STEP_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onDone fires once at the end
  }, [active, finished]);

  const c = COPY[lang];

  return (
    <div className="border-2 border-ink bg-paper-2/60 text-sm">
      <button
        type="button"
        onClick={() => finished && setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left font-pixel"
      >
        <Sprite name="scroll" size={2} />
        <span className="flex-1">{finished ? c.done(sources.length) : `${steps[active]?.label}…`}</span>
        {finished && <span aria-hidden>{open ? "▾" : "▸"}</span>}
      </button>
      {open && (
        <ol className="space-y-1.5 border-t-2 border-dashed border-line px-3 py-2.5" aria-live="polite">
          {steps.slice(0, Math.min(active + 1, steps.length)).map((s, i) => {
            const done = i < active;
            return (
              <li key={i} className="animate-fade-up flex items-start gap-2">
                <span
                  aria-hidden
                  className={`mt-1 size-3 shrink-0 border-2 border-ink ${done ? "bg-mint" : "animate-blink bg-gold"}`}
                />
                <span className={done ? "text-ink-soft" : "font-medium"}>
                  {s.label}
                  {s.source && (
                    <>
                      {" · "}
                      <a
                        href={s.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-gold decoration-2 underline-offset-2 hover:decoration-rot"
                      >
                        {s.source.title}
                      </a>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
