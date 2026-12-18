"use client";

import { useEffect, useState } from "react";
import { Sprite } from "@/components/pixel/Sprite";
import { DOC, PAL } from "@/components/pixel/sprites";
import type { Copy } from "@/lib/copy";
import type { Source } from "@/lib/types";

// The visible "research" before an answer: search, read each source, check, write.
// Built from the sources of the /ask response. Purely visual.

const STEP_MS = 850;

type Step = { label: string; source?: Source };

export function ResearchTrace({
  sources,
  text,
  onDone,
}: {
  sources: Source[];
  text: Copy;
  onDone: () => void;
}) {
  const steps: Step[] = [
    { label: text.researchSearch },
    ...sources.map((source) => ({ label: `${text.researchReading} ${hostOf(source.url)}`, source })),
    { label: text.researchCheck },
    { label: text.researchWrite },
  ];
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(true);
  const finished = active >= steps.length;

  useEffect(() => {
    if (finished) {
      const id = window.setTimeout(() => {
        setOpen(false);
        onDone();
      }, 250);
      return () => window.clearTimeout(id);
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setActive((value) => value + 1), reduce ? 120 : STEP_MS);
    return () => window.clearTimeout(id);
    // onDone fires once at the end.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, finished]);

  return (
    <div className="research">
      <button
        type="button"
        className="research-head micro"
        aria-expanded={open}
        onClick={() => finished && setOpen((value) => !value)}
      >
        <Sprite rows={DOC} palette={PAL} className="doc" scale={2} />
        <span className="research-label">
          {finished ? text.researchDone.replace("{n}", String(sources.length)) : `${steps[active]?.label} …`}
        </span>
        {finished ? <span aria-hidden="true">{open ? "▾" : "▸"}</span> : null}
      </button>
      {open ? (
        <ol className="research-steps" aria-live="polite">
          {steps.slice(0, Math.min(active + 1, steps.length)).map((step, index) => (
            <li key={index} className={index < active ? "is-done" : "is-active"}>
              <span className="research-dot" aria-hidden="true" />
              <span>
                {step.label}
                {step.source ? (
                  <>
                    {" · "}
                    <a href={step.source.url} target="_blank" rel="noopener noreferrer">
                      {step.source.title}
                    </a>
                  </>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
