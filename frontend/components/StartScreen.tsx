"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnswerText } from "@/components/AnswerText";
import { NextStepCard } from "@/components/NextStepCard";
import { copy, type Language } from "@/lib/copy";
import type { AskResponse } from "@/lib/types";

type ChatItem =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; question: string; response: AskResponse };

export function StartScreen() {
  const [language, setLanguage] = useState<Language>("en");
  const [listening, setListening] = useState(false);
  const [question, setQuestion] = useState("");
  const [items, setItems] = useState<ChatItem[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const fieldId = useId();
  const threadEnd = useRef<HTMLDivElement>(null);
  const text = copy[language];
  const hasMessages = items.length > 0 || pending;

  useEffect(() => {
    document.documentElement.lang = text.htmlLang;
  }, [text.htmlLang]);

  useEffect(() => {
    threadEnd.current?.scrollIntoView({ block: "end" });
  }, [items, pending, error]);

  async function submit(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (!trimmed || pending) {
      if (!trimmed) {
        setError(text.empty);
      }
      return;
    }
    setPending(true);
    setError("");
    setQuestion("");
    setItems((current) => [...current, { id: crypto.randomUUID(), role: "user", text: trimmed }]);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          language,
          conversation_id: sessionConversationId(),
        }),
      });
      const body = (await response.json()) as AskResponse & { error?: string };
      if (!response.ok || typeof body.answer !== "string" || !Array.isArray(body.sources)) {
        setError(body.error || text.errorGeneric);
        return;
      }
      if (body.next_step && !/^https?:\/\//.test(body.next_step.target_url)) {
        body.next_step = null;
      }
      setItems((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", question: trimmed, response: body },
      ]);
    } catch {
      setError(text.errorGeneric);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <p className="brand">{text.name}</p>
          <p className="independent">{text.independent}</p>
        </div>
        <div className="language" role="group" aria-label="Language">
          {(["de", "en"] as const).map((code) => (
            <button
              key={code}
              type="button"
              className="language-button"
              aria-pressed={language === code}
              onClick={() => {
                setLanguage(code);
                setError("");
              }}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <div className="thread" aria-live="polite">
        {hasMessages ? null : (
          <div className="empty">
            <h1 className="enter" style={{ animationDelay: "0ms" }}>
              {text.title}
            </h1>
            <p className="lead enter" style={{ animationDelay: "100ms" }}>
              {text.lead}
            </p>
            <div className="suggestions enter" style={{ animationDelay: "200ms" }}>
              <p id="examples-label">{text.examplesLabel}</p>
              <ul className="suggestion-list">
                {text.examples.map((example) => (
                  <li key={example}>
                    <button type="button" className="suggestion" onClick={() => void submit(example)}>
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {items.map((item) =>
          item.role === "user" ? (
            <div className="row row-user" key={item.id}>
              <p className="bubble bubble-user">{item.text}</p>
            </div>
          ) : (
            <div className="row row-assistant" key={item.id}>
              <article className="bubble bubble-assistant">
                <AnswerText text={item.response.answer} />
                {item.response.sources.length > 0 ? (
                  <section className="sources" aria-label={text.sources}>
                    <h2>{text.sources}</h2>
                    <ul>
                      {item.response.sources.map((source) => (
                        <li key={source.url}>
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            {source.title || text.openSource}
                          </a>
                          {source.retrieved_at ? (
                            <span>
                              {text.asOf} {source.retrieved_at}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {item.response.next_step ? (
                  <NextStepCard
                    step={item.response.next_step}
                    useCase={item.response.use_case}
                    language={language}
                    chatSummary={item.question}
                  />
                ) : null}
              </article>
            </div>
          ),
        )}

        {pending ? (
          <div className="row row-assistant">
            <p className="bubble bubble-assistant pending">
              <span className="sr-only">{text.submitting}</span>
              <span className="dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </p>
          </div>
        ) : null}
        <div ref={threadEnd} />
      </div>

      <form
        className="dock"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(question);
        }}
      >
        <div className="composer">
          <label className="sr-only" htmlFor={fieldId}>
            {text.label}
          </label>
          <textarea
            id={fieldId}
            name="question"
            value={question}
            rows={1}
            maxLength={2000}
            placeholder={text.placeholder}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void submit(question);
              }
            }}
          />
          <button
            type="button"
            className="icon-button"
            aria-label={listening ? text.listening : text.voice}
            aria-pressed={listening}
            disabled={pending}
            onClick={() => listen(language, setQuestion, setListening, () => setError(text.noVoice))}
          >
            <MicIcon />
          </button>
          <button
            type="submit"
            className="send"
            aria-label={pending ? text.submitting : text.submit}
            disabled={pending || question.trim().length === 0}
          >
            <SendIcon />
          </button>
        </div>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="limit">{text.limit}</p>
        )}
      </form>
    </div>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="send-icon">
      <path
        d="M3.2 8h9.2M8.6 4.2 12.4 8 8.6 11.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="6" y="2.2" width="4" height="7.2" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M4.2 7.4a3.8 3.8 0 0 0 7.6 0M8 11.2V13.6M5.8 13.6h4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

type SpeechResult = {
  readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }>>;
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

type SpeechRecognitionLike = {
  lang: string;
  start: () => void;
  onresult: ((event: SpeechResult) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

function sessionConversationId(): string {
  const key = "nukemars-conversation";
  const existing = window.sessionStorage.getItem(key);
  if (existing) {
    return existing;
  }
  const created = crypto.randomUUID();
  window.sessionStorage.setItem(key, created);
  return created;
}
