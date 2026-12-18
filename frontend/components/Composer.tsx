"use client";

import { useEffect, useId, useState } from "react";
import { Sprite } from "@/components/pixel/Sprite";
import { ICON_MIC, ICON_PLAY, PAL } from "@/components/pixel/sprites";
import type { Copy, Language } from "@/lib/copy";

export function Composer({
  variant,
  text,
  language,
  value,
  pending,
  onChange,
  onSubmit,
  onError,
}: {
  variant: "hero" | "dock";
  text: Copy;
  language: Language;
  value: string;
  pending: boolean;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onError: (message: string) => void;
}) {
  const fieldId = useId();
  const [listening, setListening] = useState(false);
  const hint = useRotatingHint(text.tries, variant === "hero" && value.length === 0);
  const fullHint = text.tries[hint.index];

  return (
    <div className={`composer composer-${variant}`}>
      <label className="sr-only" htmlFor={fieldId}>
        {text.label}
      </label>
      <div className="field">
        <textarea
          id={fieldId}
          name="question"
          value={value}
          rows={1}
          maxLength={2000}
          placeholder={variant === "dock" ? text.placeholder : ""}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit(value);
            }
          }}
        />
        {variant === "hero" && value.length === 0 ? (
          <span className="hint" aria-hidden="true">
            <span className="hint-prefix">{text.tryPrefix}</span> {text.quoteOpen}
            {hint.typed}
            {hint.typed.length === fullHint.length ? text.quoteClose : null}
            <span className="caret" />
          </span>
        ) : null}
      </div>
      <button
        type="button"
        className="icon-button"
        aria-label={listening ? text.listening : text.voice}
        aria-pressed={listening}
        disabled={pending}
        onClick={() => listen(language, onChange, setListening, () => onError(text.noVoice))}
      >
        <Sprite rows={ICON_MIC} palette={PAL} className="icon-mic" scale={2} />
      </button>
      <button
        type="submit"
        className="btn btn-red start-button"
        aria-label={pending ? text.submitting : text.submit}
        disabled={pending || value.trim().length === 0}
      >
        <Sprite rows={ICON_PLAY} palette={PAL} className="btn-icon" scale={2} />
        <span className="start-label" aria-hidden="true">
          {text.submit}
        </span>
      </button>
    </div>
  );
}

/** Types example questions letter by letter, like an old game intro. Static with reduced motion. */
function useRotatingHint(items: string[], active: boolean) {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    setIndex(0);
    setCount(0);
  }, [items]);

  useEffect(() => {
    if (!active) {
      return;
    }
    const current = items[index % items.length];
    if (reduced) {
      const timer = window.setTimeout(() => setIndex((value) => (value + 1) % items.length), 4500);
      return () => window.clearTimeout(timer);
    }
    if (count < current.length) {
      const timer = window.setTimeout(() => setCount((value) => value + 1), count === 0 ? 350 : 34);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % items.length);
      setCount(0);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [items, index, count, active, reduced]);

  const safeIndex = index % items.length;
  const current = items[safeIndex];
  return { index: safeIndex, typed: reduced ? current : current.slice(0, count) };
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

type SpeechResult = {
  readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }>>;
};

type SpeechRecognitionLike = {
  lang: string;
  start: () => void;
  onresult: ((event: SpeechResult) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function listen(
  language: Language,
  setQuestion: (value: string) => void,
  setListening: (value: boolean) => void,
  onUnavailable: () => void,
) {
  const recognitionWindow = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Recognition =
    recognitionWindow.SpeechRecognition ?? recognitionWindow.webkitSpeechRecognition;
  if (!Recognition) {
    onUnavailable();
    return;
  }
  const recognition = new Recognition();
  recognition.lang = language === "de" ? "de-AT" : "en-US";
  recognition.onresult = (event: SpeechResult) => {
    setQuestion(event.results[0][0].transcript);
  };
  recognition.onend = () => setListening(false);
  recognition.onerror = () => setListening(false);
  setListening(true);
  recognition.start();
}
