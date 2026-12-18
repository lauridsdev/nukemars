"use client";

import { useState, type ReactNode } from "react";
import { HeroScene } from "@/components/pixel/HeroScene";
import { Sprite } from "@/components/pixel/Sprite";
import { ICON_PAUSE, ICON_PLAY, PAL } from "@/components/pixel/sprites";
import type { Copy } from "@/lib/copy";

export function Hero({
  text,
  composer,
  status,
}: {
  text: Copy;
  composer: ReactNode;
  status: ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero-title">
        {text.title}
        <span className="hero-dot">{text.titleDot}</span>
      </h1>
      <p className="hero-lead">{text.lead}</p>

      <div className="screen-wrap">
        <div className={paused ? "screen is-paused" : "screen"}>
          <div className="screen-inner">
            <HeroScene />
            <div className="screen-ui">{composer}</div>
            <p className="press-start" aria-hidden="true">
              Press start
            </p>
            <button
              type="button"
              className="scene-toggle"
              aria-label={paused ? text.play : text.pause}
              onClick={() => setPaused((value) => !value)}
            >
              <Sprite rows={paused ? ICON_PLAY : ICON_PAUSE} palette={PAL} className="btn-icon" scale={2} />
            </button>
          </div>
        </div>
      </div>
      {status}
    </section>
  );
}
