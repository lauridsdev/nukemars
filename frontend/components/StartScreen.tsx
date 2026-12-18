"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Composer } from "@/components/Composer";
import { GuideMessage } from "@/components/GuideMessage";
import { Hero } from "@/components/Landing";
import { NextStepCard } from "@/components/NextStepCard";
import { Sprite } from "@/components/pixel/Sprite";
import { COIN, DOC, PAL, STAR_TILE } from "@/components/pixel/sprites";
import { SiteHeader } from "@/components/SiteHeader";
import { copy, type Copy, type Language } from "@/lib/copy";
import type { AskResponse } from "@/lib/types";

type ChatItem =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "assistant"; question: string; response: AskResponse };

export function StartScreen() {
  const [language, setLanguage] = useState<Language>("en");
  const [question, setQuestion] = useState("");
  const [items, setItems] = useState<ChatItem[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [questStarted, setQuestStarted] = useState(false);
  const threadEnd = useRef<HTMLDivElement>(null);
  const text = copy[language];
  const chatting = items.length > 0 || pending;

  const answered = items.some((item) => item.role === "assistant");
  const unlocked = items.some(
    (item) => item.role === "assistant" && item.response.next_step?.quest_available,
  );
  const stage = questStarted ? 4 : unlocked ? 3 : answered ? 2 : 1;
  const ticket = items.filter((item) => item.role === "user").length;

  useEffect(() => {
    document.documentElement.lang = text.htmlLang;
  }, [text.htmlLang]);

  const followThread = useCallback(() => {
    threadEnd.current?.scrollIntoView({ block: "end" });
  }, []);

  useEffect(() => {
    if (chatting) {
      followThread();
    }
  }, [chatting, items, pending, error, followThread]);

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

  function reset() {
    setItems([]);
    setQuestion("");
    setError("");
    setQuestStarted(false);
    window.sessionStorage.removeItem(CONVERSATION_KEY);
    window.scrollTo({ top: 0 });
  }

  const errorMessage = error ? (
    <p className="form-error" role="alert">
      {error}
    </p>
  ) : null;

  const composer = (variant: "hero" | "dock") => (
    <form
      className={`composer-form composer-form-${variant}`}
      onSubmit={(event) => {
        event.preventDefault();
        void submit(question);
      }}
    >
      <Composer
        variant={variant}
        text={text}
        language={language}
        value={question}
        pending={pending}
        onChange={(value) => {
          setQuestion(value);
          if (error) {
            setError("");
          }
        }}
        onSubmit={(value) => void submit(value)}
        onError={setError}
      />
    </form>
  );

  return (
    <div className={chatting ? "app is-chatting" : "app"}>
      <div className="rwr" aria-hidden="true" />
      <SiteHeader
        text={text}
        language={language}
        onLanguage={(code) => {
          setLanguage(code);
          setError("");
        }}
        stage={chatting ? stage : null}
        onReset={chatting && !pending ? reset : null}
      />

      {chatting ? (
        <>
          <main id="main" className="thread" aria-live="polite">
            {items.map((item) =>
              item.role === "user" ? (
                <div className="msg msg-user" key={item.id}>
                  <p className="bubble-user">{item.text}</p>
                </div>
              ) : (
                <div className="msg msg-guide" key={item.id}>
                  <Sprite rows={STAR_TILE} palette={PAL} className="avatar" scale={4} />
                  <article className="answer card-px">
                    <p className="micro answer-tag">{text.guideName}</p>
                    <GuideMessage
                      response={item.response}
                      text={text}
                      onProgress={followThread}
                      after={
                        <>
                          <Sources text={text} response={item.response} />
                          {item.response.next_step ? (
                            <NextStepCard
                              step={item.response.next_step}
                              useCase={item.response.use_case}
                              language={language}
                              chatSummary={item.question}
                              text={text}
                              onStart={() => setQuestStarted(true)}
                            />
                          ) : null}
                        </>
                      }
                    />
                  </article>
                </div>
              ),
            )}

            {pending ? (
              <div className="msg msg-guide">
                <Sprite rows={STAR_TILE} palette={PAL} className="avatar" scale={4} />
                <div className="answer card-px pending" role="status">
                  <div className="ticket" aria-hidden="true">
                    <span className="micro">{text.ticket}</span>
                    <span className="ticket-num">{String(ticket).padStart(3, "0")}</span>
                  </div>
                  <div className="pending-body">
                    <p className="pending-title">{text.submitting}</p>
                    <span className="loadbar" aria-hidden="true">
                      {Array.from({ length: 10 }, (_, index) => (
                        <span key={index} style={{ animationDelay: `${index * 120}ms` }} />
                      ))}
                    </span>
                    <p className="pending-note" aria-hidden="true">
                      {text.ticketNote}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
            <div ref={threadEnd} />
          </main>

          <div className="dock">
            {composer("dock")}
            {errorMessage ?? <p className="limit">{text.limit}</p>}
          </div>
        </>
      ) : (
        <main id="main" className="landing">
          <Hero text={text} composer={composer("hero")} status={errorMessage} />
        </main>
      )}
    </div>
  );
}

function Sources({ text, response }: { text: Copy; response: AskResponse }) {
  if (response.sources.length === 0) {
    return null;
  }
  return (
    <section className="sources" aria-label={text.sources}>
      <h2 className="micro sources-title">
        <Sprite rows={COIN} palette={PAL} className="coin" scale={2} />
        {text.sources}
        <span className="sources-count">×{response.sources.length}</span>
      </h2>
      <ul>
        {response.sources.map((source) => (
          <li key={source.url}>
            <Sprite rows={DOC} palette={PAL} className="doc" scale={2} />
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              {source.title || text.openSource}
            </a>
            {source.retrieved_at ? (
              <span className="asof">
                {text.asOf} {source.retrieved_at}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

const CONVERSATION_KEY = "nukemars-conversation";

function sessionConversationId(): string {
  const existing = window.sessionStorage.getItem(CONVERSATION_KEY);
  if (existing) {
    return existing;
  }
  const created = crypto.randomUUID();
  window.sessionStorage.setItem(CONVERSATION_KEY, created);
  return created;
}
