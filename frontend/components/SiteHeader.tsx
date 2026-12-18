"use client";

import { Sprite } from "@/components/pixel/Sprite";
import { ICON_PLUS, PAL, STAR_TILE } from "@/components/pixel/sprites";
import type { Copy, Language } from "@/lib/copy";

function Brand() {
  return (
    <span className="brand">
      <Sprite rows={STAR_TILE} palette={PAL} className="brand-mark" scale={3} />
      <span className="brand-word">
        <span>
          F<span className="brand-star">*</span> with
        </span>{" "}
        <span>Bureaucracy</span>
      </span>
    </span>
  );
}

export function SiteHeader({
  text,
  language,
  onLanguage,
  stage,
  onReset,
}: {
  text: Copy;
  language: Language;
  onLanguage: (language: Language) => void;
  stage: number | null;
  onReset: (() => void) | null;
}) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="brand-link" href="/" aria-label={`${text.name}. ${text.home}`}>
          <Brand />
        </a>

        {stage !== null ? <QuestTracker text={text} stage={stage} /> : null}

        <div className="header-actions">
          {onReset ? (
            <button type="button" className="btn btn-ghost btn-small new-question" onClick={onReset}>
              <Sprite rows={ICON_PLUS} palette={PAL} className="btn-icon" scale={2} />
              <span>{text.newQuestion}</span>
            </button>
          ) : null}
          <div className="language" role="group" aria-label="Language / Sprache">
            {(["de", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                className="language-button"
                aria-pressed={language === code}
                lang={code}
                onClick={() => onLanguage(code)}
              >
                <span aria-hidden="true">{code.toUpperCase()}</span>
                <span className="sr-only">{code === "de" ? "Deutsch" : "English"}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

/** Ask → Guide → Quest. stage is 1–3, or 4 once the quest was started. */
export function QuestTracker({ text, stage }: { text: Copy; stage: number }) {
  return (
    <ol className="tracker" aria-label={text.stageLabel}>
      {text.stages.map((label, index) => {
        const step = index + 1;
        const state = step < stage ? "done" : step === stage ? "current" : "next";
        return (
          <li
            key={label}
            className={`tracker-step is-${state}`}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className="tracker-num" key={`${step}-${state}`}>
              {state === "done" ? "✓" : step}
            </span>
            <span className="tracker-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
