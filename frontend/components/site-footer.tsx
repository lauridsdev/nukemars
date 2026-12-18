"use client";

import { useLang } from "./providers";

export function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="px-5 py-6 text-center text-xs text-ink-soft">
      <p>{t.footer}</p>
    </footer>
  );
}
