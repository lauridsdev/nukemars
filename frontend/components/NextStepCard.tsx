"use client";

import { useId, useState } from "react";
import { Sprite } from "@/components/pixel/Sprite";
import { GOAL_FLAG, ICON_EXTERNAL, ICON_PLAY, PAL } from "@/components/pixel/sprites";
import type { Copy } from "@/lib/copy";
import { handoffToExtension } from "@/lib/quest";
import { QUEST_LEVELS, type NextStep } from "@/lib/types";

const BURST = [
  [-60, -34, "#c8102e"],
  [-38, -54, "#ffc53d"],
  [-12, -62, "#ffffff"],
  [14, -58, "#c8102e"],
  [40, -48, "#ffc53d"],
  [62, -26, "#1f8a4c"],
  [-70, -6, "#ffc53d"],
  [72, -4, "#c8102e"],
] as const;

export function NextStepCard({
  step,
  useCase,
  language,
  chatSummary,
  text,
  onStart,
}: {
  step: NextStep;
  useCase: string;
  language: string;
  chatSummary: string;
  text: Copy;
  onStart: () => void;
}) {
  const titleId = useId();
  const [extensionMissing, setExtensionMissing] = useState(false);
  const unlocked = step.quest_available;
  const levels = unlocked ? QUEST_LEVELS[useCase] : undefined;
  const host = hostOf(step.target_url);

  return (
    <section
      className={unlocked ? "quest quest-unlocked" : "quest"}
      aria-labelledby={titleId}
    >
      <div className="quest-head">
        <h2 className="micro quest-title" id={titleId}>
          {unlocked ? text.questUnlocked : text.nextStep}
        </h2>
        {unlocked ? (
          <>
            <span className="stamp" aria-hidden="true">
              {text.approved}
            </span>
            <span className="burst" aria-hidden="true">
              {BURST.map(([x, y, color], index) => (
                <span
                  key={index}
                  style={{ "--x": `${x}px`, "--y": `${y}px`, background: color } as React.CSSProperties}
                />
              ))}
            </span>
          </>
        ) : null}
      </div>

      {levels ? (
        <ol className="quest-levels" aria-hidden="true">
          {Array.from({ length: levels }, (_, index) => (
            <li key={index} className={index === 0 ? "lvl lvl-open" : "lvl lvl-fog"}>
              <span className="lvl-num">{index === 0 ? 1 : "?"}</span>
            </li>
          ))}
          <li className="lvl lvl-goal">
            <Sprite rows={GOAL_FLAG} palette={PAL} className="goal-flag" scale={3} />
          </li>
        </ol>
      ) : null}

      <p className="quest-meta">
        {levels ? (
          <span>
            {levels} {text.levels}
          </span>
        ) : null}
        {host ? (
          <span>
            {text.opens} <strong>{host}</strong>
          </span>
        ) : null}
      </p>

      <a
        className={unlocked ? "btn btn-red btn-large" : "btn btn-gold btn-large"}
        href={step.target_url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          if (!unlocked) {
            return;
          }
          onStart();
          const delivered = handoffToExtension({
            use_case: useCase,
            language,
            chat_summary: chatSummary,
            target_url: step.target_url,
          });
          setExtensionMissing(!delivered);
        }}
      >
        <Sprite rows={unlocked ? ICON_PLAY : ICON_EXTERNAL} palette={PAL} className="btn-icon" scale={2} />
        <span>{step.label}</span>
      </a>

      {step.requires_id_austria ? <p className="quest-note">{text.idAustria}</p> : null}
      {unlocked ? <p className="quest-note">{text.share}</p> : null}
      {extensionMissing ? (
        <p className="quest-note quest-warning" role="status">
          {text.extensionMissing}
        </p>
      ) : null}
    </section>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
