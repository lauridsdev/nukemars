"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ask } from "@/lib/retrieval";
import type { AskResponse } from "@/lib/types";
import { Composer } from "./composer";
import { Sprite } from "./pixel-art";
import { QuestCard } from "./quest-card";
import { useLang } from "./providers";

type Turn = { id: number; question: string; status: "loading" | "done" | "error"; data?: AskResponse };

function formatDate(iso: string, lang: string) {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(lang === "de" ? "de-AT" : "en-GB");
}

function Loader({ lines }: { lines: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), 1200);
    return () => clearInterval(id);
  }, [lines.length]);
  return (
    <div role="status" className="flex items-center gap-4 py-2">
      <div className="animate-float">
        <Sprite name="horse" size={3} />
      </div>
      <p className="font-pixel text-lg text-ink-soft">{lines[i]}</p>
    </div>
  );
}

function Answer({ turn, question }: { turn: Turn; question: string }) {
  const { t, lang } = useLang();
  const data = turn.data;
  if (turn.status === "loading") return <Loader lines={t.guide.loading} />;
  if (turn.status === "error" || !data)
    return (
      <p role="alert" className="text-ink-soft">
        {t.guide.error}
      </p>
    );

  return (
    <div className="animate-fade-up space-y-5">
      <div className="space-y-4 text-[17px] leading-relaxed">
        <ReactMarkdown
          components={{
            ul: (p) => <ul className="ml-5 list-disc space-y-1 marker:text-rot" {...p} />,
            ol: (p) => <ol className="ml-5 list-decimal space-y-1 marker:font-pixel marker:text-rot" {...p} />,
            strong: (p) => <strong className="font-semibold" {...p} />,
          }}
        >
          {data.answer}
        </ReactMarkdown>
      </div>

      {data.sources.length > 0 && (
        <div>
          <p className="flex items-center gap-2 font-pixel text-sm">
            <Sprite name="scroll" size={2} /> {t.guide.sources}
          </p>
          <ol className="mt-2 space-y-1.5 text-sm">
            {data.sources.map((s, i) => (
              <li key={s.url} className="flex gap-2">
                <span className="font-pixel text-rot">[{i + 1}]</span>
                <span>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-gold decoration-2 underline-offset-4 hover:decoration-rot"
                  >
                    {s.title}
                  </a>
                  <span className="text-ink-soft"> · {t.guide.retrieved} {formatDate(s.retrieved_at, lang)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {data.next_step?.quest_available && data.use_case && (
        <QuestCard key={turn.id} useCase={data.use_case} nextStep={data.next_step} question={question} />
      )}
    </div>
  );
}

export function Chat() {
  const { t, lang } = useLang();
  const [turns, setTurns] = useState<Turn[]>([]);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const busy = turns.some((x) => x.status === "loading");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns]);

  async function onAsk(question: string) {
    const id = nextId.current++;
    setTurns((s) => [...s, { id, question, status: "loading" }]);
    try {
      const data = await ask({ question, language: lang });
      setTurns((s) => s.map((x) => (x.id === id ? { ...x, status: "done", data } : x)));
    } catch {
      setTurns((s) => s.map((x) => (x.id === id ? { ...x, status: "error" } : x)));
    }
  }

  if (turns.length === 0) {
    return (
      <div className="bg-dots flex min-h-full flex-col items-center justify-center px-5 py-16">
        <div className="w-full max-w-2xl text-center">
          <div className="flex justify-center" aria-hidden>
            <Sprite name="horse" size={5} />
          </div>
          <h1 className="mt-5 font-pixel text-5xl font-bold leading-none tracking-tight md:text-6xl">
            {t.hero.title.split(",")[0]}, <span className="text-rot">{t.hero.title.split(",")[1]?.trim()}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-ink-soft">{t.hero.sub}</p>
          <div className="mt-8 text-left">
            <Composer onAsk={onAsk} placeholder={t.hero.placeholder} autoFocus />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-ink-soft">{t.hero.try}</span>
            {t.examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => onAsk(ex)}
                className="border-2 border-ink bg-paper px-3 py-1.5 text-left transition-colors hover:bg-gold"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-2xl flex-1 px-5 pt-8">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setTurns([])}
            className="text-sm font-medium text-ink-soft underline decoration-2 underline-offset-4 hover:text-rot"
          >
            ← {t.hero.new_chat}
          </button>
        </div>
        <ol className="mt-4 space-y-10 pb-8" aria-live="polite">
          {turns.map((turn) => (
            <li key={turn.id} className="space-y-5">
              <div className="flex justify-end">
                <p className="max-w-[85%] border-2 border-ink bg-gold px-4 py-2.5 font-medium">{turn.question}</p>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center border-2 border-ink bg-rot font-pixel text-lg text-paper" aria-hidden>
                  f
                </span>
                <div className="min-w-0 flex-1">
                  <Answer turn={turn} question={turn.question} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div ref={endRef} />
      </div>
      <div className="sticky bottom-0 bg-gradient-to-t from-paper via-paper to-transparent pb-5 pt-6">
        <div className="mx-auto max-w-2xl px-5">
          <Composer onAsk={onAsk} placeholder={t.hero.followup} disabled={busy} />
        </div>
      </div>
    </div>
  );
}
