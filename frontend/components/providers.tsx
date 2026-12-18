"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DICTS, type Dict } from "@/lib/i18n";
import type { Language } from "@/lib/types";

const LANG_KEY = "fwb.lang";

interface LangCtx {
  lang: Language;
  t: Dict;
  setLang: (l: Language) => void;
}

const Ctx = createContext<LangCtx>({ lang: "en", t: DICTS.en, setLang: () => {} });

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem(LANG_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read persisted choice once after hydration
    if (saved === "de" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
  }, []);

  return <Ctx.Provider value={{ lang, t: DICTS[lang], setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}
