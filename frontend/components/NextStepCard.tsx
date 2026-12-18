"use client";

import { handoffToExtension } from "@/lib/quest";
import type { NextStep } from "@/lib/types";

export function NextStepCard({
  step,
  useCase,
  language,
  chatSummary,
}: {
  step: NextStep;
  useCase: string;
  language: string;
  chatSummary: string;
}) {
  return (
    <section className="next-step" aria-label={step.label}>
      <a
        className="button button-primary"
        href={step.target_url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          if (!step.quest_available) {
            return;
          }
          handoffToExtension({
            use_case: useCase,
            language,
            chat_summary: chatSummary,
          });
        }}
      >
        <span>{step.label}</span>
        <ExternalIcon />
      </a>
    </section>
  );
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="external-icon">
      <path
        d="M6.2 3.6H3.6v8.8h8.8V9.4M8.2 3.6h4.2V7.8M12.1 3.9 7.2 8.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
