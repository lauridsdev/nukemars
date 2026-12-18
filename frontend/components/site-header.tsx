"use client";

import { Logo } from "./logo";
import { useLang } from "./providers";

export function SiteHeader() {
  const { t, lang, setLang } = useLang();
  return (
    <header className="border-b-2 border-ink bg-paper">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
        <Logo />
        <button
          type="button"
          onClick={() => setLang(lang === "en" ? "de" : "en")}
          aria-label={t.lang_toggle_label}
          className="text-sm font-medium underline decoration-2 underline-offset-4 hover:text-rot"
        >
          {t.lang_toggle}
        </button>
      </div>
    </header>
  );
}
