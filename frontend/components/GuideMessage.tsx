"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnswerText } from "@/components/AnswerText";
import { ResearchTrace } from "@/components/ResearchTrace";
import type { Copy } from "@/lib/copy";
import type { AskResponse } from "@/lib/types";

// One guide answer, played like a live agent: research trace, then the answer
// word by word, then the sources and the quest card (passed in as `after`).

const WORDS_PER_TICK = 3;
const TICK_MS = 28;

export function GuideMessage({
  response,
  text,
  after,
  onProgress,
}: {
  response: AskResponse;
  text: Copy;
  after: ReactNode;
  onProgress: () => void;
}) {
  const [phase, setPhase] = useState<"research" | "writing" | "done">(
    response.sources.length > 0 ? "research" : "writing",
  );
  const words = response.answer.split(/(\s+)/);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (phase !== "writing") {
      return;
    }
    if (shown >= words.length) {
      setPhase("done");
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(
      () => setShown((value) => Math.min(words.length, value + (reduce ? words.length : WORDS_PER_TICK))),
      TICK_MS,
    );
    return () => window.clearTimeout(id);
  }, [phase, shown, words.length]);

  useEffect(onProgress, [phase, shown, onProgress]);

  return (
    <>
      {response.sources.length > 0 ? (
        <ResearchTrace sources={response.sources} text={text} onDone={() => setPhase("writing")} />
      ) : null}
      {phase === "writing" ? (
        <div aria-busy="true">
          <AnswerText text={tidyPartial(words.slice(0, shown).join(""))} />
          <span className="stream-caret" aria-hidden="true" />
        </div>
      ) : null}
      {phase === "done" ? (
        <>
          <AnswerText text={response.answer} />
          {after}
        </>
      ) : null}
    </>
  );
}

/** While streaming, hide a half-written [link](url) and close an open **bold**. */
function tidyPartial(partial: string): string {
  const text = partial.replace(/\[[^\]]*(\]\([^)]*)?$/, "");
  return (text.match(/\*\*/g)?.length ?? 0) % 2 === 1 ? `${text}**` : text;
}
