"use client";

import { useState } from "react";
import { useLang } from "./providers";

export function Composer({
  onAsk,
  placeholder,
  disabled,
  autoFocus,
}: {
  onAsk: (q: string) => void;
  placeholder: string;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const { t } = useLang();
  const [value, setValue] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q || disabled) return;
    onAsk(q);
    setValue("");
  }

  return (
    <form onSubmit={submit} role="search" className="card-pixel flex items-stretch bg-white transition-shadow focus-within:shadow-[6px_6px_0_0_var(--color-rot)]">
      <label htmlFor="ask" className="sr-only">
        {t.hero.label}
      </label>
      <span aria-hidden className="grid place-items-center pl-4 font-pixel text-xl text-rot">
        &gt;
      </span>
      <input
        id="ask"
        autoFocus={autoFocus}
        autoComplete="off"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent px-3 py-4 text-lg outline-none placeholder:text-ink-soft/70 focus-visible:outline-none"
      />
      <button
        type="submit"
        disabled={!value.trim() || disabled}
        className="m-2 bg-rot px-5 font-pixel text-lg text-paper transition-colors hover:bg-rot-dark disabled:bg-rot/50"
      >
        {t.hero.submit}
      </button>
    </form>
  );
}
