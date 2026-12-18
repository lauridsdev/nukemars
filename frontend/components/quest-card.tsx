"use client";

import { useState } from "react";
import { startQuest } from "@/lib/extension";
import { questById } from "@/lib/quests";
import type { NextStep } from "@/lib/types";
import { Sprite } from "./pixel-art";
import { useLang } from "./providers";

// One quest per journey. The "rank" is a joke that belongs to this journey only:
// you start as rank 1 and each finished level would move you up one rank.

export function QuestCard({ useCase, nextStep, question }: { useCase: string; nextStep: NextStep; question: string }) {
  const { t, lang } = useLang();
  const quest = questById(useCase);
  const [started, setStarted] = useState(false);
  const levels = quest?.levels ?? [];
  const ranks = t.quest.ranks;
  const goal = ranks[Math.min(levels.length, ranks.length - 1)];

  function onStart() {
    startQuest({ use_case: useCase, language: lang, chat_summary: question.slice(0, 200) }, nextStep.target_url);
    setStarted(true);
  }

  return (
    <section aria-label={t.quest.unlocked} className="card-pixel animate-pop overflow-hidden bg-white">
      <div className="flex items-center justify-between gap-4 bg-ink px-5 py-4 text-paper">
        <div>
          <p className="flex items-center gap-2 font-pixel text-sm text-gold">
            <Sprite name="star" size={2} /> {t.quest.unlocked}
          </p>
          <h2 className="mt-1 text-xl font-bold">{quest?.title[lang] ?? nextStep.label}</h2>
          {levels.length > 0 && <p className="text-sm text-paper/75">{t.quest.stats(levels.length)}</p>}
        </div>
        {levels.length > 0 && (
          <div className="hidden shrink-0 text-right text-xs sm:block">
            <p className="text-paper/60">{t.quest.rank_now}</p>
            <p className="font-pixel text-sm">Lvl 1 · {ranks[0]}</p>
            <p className="mt-1.5 text-paper/60">{t.quest.rank_goal}</p>
            <p className="font-pixel text-sm text-gold">
              Lvl {levels.length + 1} · {goal}
            </p>
          </div>
        )}
      </div>

      {levels.length > 0 && (
        <ol className="flex items-center gap-1.5 px-5 pt-5" aria-label="Quest map">
          {levels.map((l, i) => (
            <li key={l.id} className="flex flex-1 items-center gap-1.5">
              <span
                title={i === 0 ? l.title[lang] : t.quest.hidden}
                className={`grid size-7 shrink-0 place-items-center border-2 font-pixel text-xs ${
                  i === 0 ? "border-ink bg-gold" : l.boss ? "border-rot bg-fog text-rot" : "border-ink/30 bg-fog text-ink/40"
                }`}
              >
                {l.boss && i !== 0 ? "!" : i + 1}
                <span className="sr-only">{i === 0 ? l.title[lang] : t.quest.hidden}</span>
              </span>
              <span aria-hidden className="h-0.5 flex-1 bg-[repeating-linear-gradient(to_right,var(--color-ink)_0_4px,transparent_4px_8px)] opacity-40" />
            </li>
          ))}
          <li className="grid size-7 shrink-0 place-items-center border-2 border-ink bg-mint text-xs" title={t.quest.finish}>
            ⚑<span className="sr-only">{t.quest.finish}</span>
          </li>
        </ol>
      )}
      {levels[0] && (
        <p className="px-5 pt-2 text-sm">
          <span className="font-pixel text-rot">1</span> {levels[0].title[lang]}
        </p>
      )}

      <div className="p-5">
        <button type="button" onClick={onStart} className="btn-pixel w-full bg-rot px-5 py-3 font-pixel text-lg text-paper">
          {t.quest.start} ↗
        </button>
        <p className="mt-2 text-center text-xs text-ink-soft">
          {t.quest.opens} {nextStep.requires_id_austria ? t.quest.login_needed : t.quest.login_free}
          {quest?.stop_before ? ` ${t.quest.finish}: „${quest.stop_before}“.` : ""}
        </p>
        {started && (
          <p role="status" className="animate-fade-up mt-3 border-2 border-ink bg-mint px-3 py-2 text-center text-sm font-medium">
            {t.quest.started}
          </p>
        )}
        <p className="mt-3 border-t-2 border-dashed border-line pt-3 text-xs text-ink-soft">{t.quest.note}</p>
      </div>
    </section>
  );
}
