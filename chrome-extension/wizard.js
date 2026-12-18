/* Pixel Wizard Companion for f* with bureaucracy Chrome Extension.
 *
 * Mounts inside the overlay Shadow DOM, stays present whenever the guide is
 * active, glides next to whichever field the LiveKit agent selects, reacts to
 * highlights/clicks/completions, and jumps when poked.
 */

(function (root) {
  const NATIVE_WIDTH = 288;
  const NATIVE_HEIGHT = 416;
  const SCALE = 0.38;
  const WIZARD_SIZE = {
    width: Math.round(NATIVE_WIDTH * SCALE),
    height: Math.round(NATIVE_HEIGHT * SCALE),
  };

  const PUFF_SPECS = [
    ["puff-large.png", 56, 160, 160, 0, -70, 0],
    ["puff-large.png", -2, 202, 160, -82, 43, 0.04],
    ["puff-large.png", 114, 202, 160, 82, 43, 0.06],
    ["puff-large.png", 56, 70, 160, 0, -140, 0.02],
    ["puff-small.png", 36, 140, 112, -87, -97, 0.08],
    ["puff-small.png", 124, 140, 112, 87, -97, 0.05],
    ["puff-small.png", -2, 288, 112, -64, 59, 0.1],
    ["puff-small.png", 162, 288, 112, 64, 59, 0.09],
    ["puff-large.png", 56, 250, 160, 0, 80, 0.03],
    ["puff-small.png", 80, 16, 112, 0, -140, 0.07],
    ["puff-small.png", -16, 194, 112, -108, -8, 0.12],
    ["puff-small.png", 176, 194, 112, 108, -8, 0.11],
    ["puff-small.png", 148, 0, 112, 40, -132, 0.05],
    ["puff-small.png", -4, 72, 112, -70, -115, 0.07],
    ["puff-small.png", 80, 336, 112, 0, 80, 0.04],
  ];

  const POKE_STARS = [
    [-110, -60, "#FFF3C4"],
    [-80, -120, "#2F8A8F"],
    [0, -150, "#FFF3C4"],
    [85, -115, "#FFF3C4"],
    [115, -50, "#2F8A8F"],
    [-130, 10, "#FFF3C4"],
  ];

  const CLOUD_STARS = [
    [-150, -90, "#FFF3C4"],
    [-90, -170, "#2F8A8F"],
    [10, -200, "#FFF3C4"],
    [110, -160, "#FFF3C4"],
    [160, -70, "#2F8A8F"],
    [-170, 20, "#FFF3C4"],
    [170, 40, "#FFF3C4"],
  ];

  function resolveAssetUrl(filename) {
    try {
      if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.getURL === "function") {
        return chrome.runtime.getURL(`wizard/assets/${filename}`);
      }
    } catch {
      // Fall back to relative path in non-extension contexts.
    }
    return `wizard/assets/${filename}`;
  }

  function buildWizardCss() {
    const waveRight = resolveAssetUrl("wave-arm-right-sheet.png");
    const waveLeft = resolveAssetUrl("wave-arm-left-sheet.png");
    const jumpArm = resolveAssetUrl("jump-arm-sheet.png");

    return `
      .nm-wizard-anchor {
        position: fixed;
        top: 0;
        left: 0;
        width: ${WIZARD_SIZE.width}px;
        height: ${WIZARD_SIZE.height}px;
        pointer-events: none;
        opacity: 0;
        visibility: hidden;
        will-change: transform, opacity;
        transition:
          opacity 200ms ease,
          transform 460ms cubic-bezier(0.22, 1.12, 0.36, 1);
      }

      .nm-wizard-anchor.is-visible {
        opacity: 1;
        visibility: visible;
      }

      .nm-wizard-anchor.is-tracking {
        transition: opacity 200ms ease;
      }

      .nm-wizard-hitbox {
        position: relative;
        width: 100%;
        height: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: pointer;
        pointer-events: auto;
        outline: none;
        filter: drop-shadow(0 6px 10px rgba(23, 20, 31, 0.28));
        transition: filter 160ms ease;
      }

      .nm-wizard-hitbox:hover {
        filter:
          drop-shadow(0 8px 14px rgba(23, 20, 31, 0.36))
          drop-shadow(0 0 8px rgba(255, 197, 61, 0.48));
      }

      .nm-wizard-hitbox:focus-visible {
        outline: 2px dashed #ffc53d;
        outline-offset: 4px;
      }

      .nm-wizard-flip {
        position: relative;
        width: 100%;
        height: 100%;
        transform-origin: center center;
        transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      .nm-wizard-anchor.is-facing-right .nm-wizard-flip {
        transform: scaleX(-1);
      }

      .nm-wizard-scale {
        position: absolute;
        left: 0;
        top: 0;
        width: ${NATIVE_WIDTH}px;
        height: ${NATIVE_HEIGHT}px;
        transform: scale(${SCALE});
        transform-origin: top left;
        pointer-events: none;
      }

      /* 8-bit speech bubble above or below the wizard */
      .nm-wz-bubble {
        position: absolute;
        left: 50%;
        bottom: calc(100% + 10px);
        transform: translateX(-50%) translateY(6px) scale(0.94);
        min-width: 96px;
        max-width: 215px;
        padding: 6px 10px;
        background: #17141f;
        color: #fff8e7;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11px;
        font-weight: 700;
        line-height: 1.3;
        letter-spacing: 0.01em;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        pointer-events: none;
        opacity: 0;
        box-shadow:
          0 -2px 0 0 #ffc53d,
          0 2px 0 0 #ffc53d,
          -2px 0 0 0 #ffc53d,
          2px 0 0 0 #ffc53d,
          0 -4px 0 0 #17141f,
          0 4px 0 0 #17141f,
          -4px 0 0 0 #17141f,
          4px 0 0 0 #17141f,
          4px 6px 0 0 rgba(23, 20, 31, 0.3);
        transition: opacity 160ms ease, transform 180ms cubic-bezier(0.22, 1.2, 0.36, 1);
      }

      .nm-wz-bubble::after {
        content: "";
        position: absolute;
        left: 50%;
        top: calc(100% + 2px);
        width: 8px;
        height: 6px;
        margin-left: -4px;
        background: #ffc53d;
        clip-path: polygon(0 0, 100% 0, 50% 100%);
      }

      .nm-wz-bubble.is-below {
        bottom: auto;
        top: calc(100% + 10px);
        transform: translateX(-50%) translateY(-6px) scale(0.94);
      }

      .nm-wz-bubble.is-below::after {
        top: auto;
        bottom: calc(100% + 2px);
        clip-path: polygon(50% 0, 0 100%, 100% 100%);
      }

      .nm-wz-bubble.is-shown {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
      }

      /* Floating +10 XP pixel pop on step completion */
      .nm-wz-xp {
        position: absolute;
        left: 50%;
        top: -6px;
        transform: translateX(-50%);
        color: #ffc53d;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.04em;
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        text-shadow:
          2px 0 0 #17141f,
          -2px 0 0 #17141f,
          0 2px 0 #17141f,
          0 -2px 0 #17141f,
          2px 2px 0 #17141f;
      }

      .nm-wz-xp.is-popping {
        animation: nm-wz-xp-rise 1.05s cubic-bezier(0.2, 0.85, 0.35, 1) forwards;
      }

      @keyframes nm-wz-xp-rise {
        0% { opacity: 0; transform: translateX(-50%) translateY(8px) scale(0.6); }
        18% { opacity: 1; transform: translateX(-50%) translateY(-6px) scale(1.18); }
        70% { opacity: 1; transform: translateX(-50%) translateY(-28px) scale(1); }
        100% { opacity: 0; transform: translateX(-50%) translateY(-42px) scale(0.92); }
      }

      /* Mini arrival sparkles when teleporting/gliding to a new field */
      .nm-wz-sparkles {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }

      .nm-wz-spark {
        position: absolute;
        left: 50%;
        top: 52%;
        width: 10px;
        height: 10px;
        margin: -5px 0 0 -5px;
        opacity: 0;
      }

      .nm-wz-sparkles.is-bursting .nm-wz-spark {
        animation: nm-wz-spark-out 520ms ease-out forwards;
      }

      @keyframes nm-wz-spark-out {
        0% { opacity: 0; transform: translate(0, 0) scale(0.3); }
        25% { opacity: 1; }
        100% { opacity: 0; transform: translate(var(--sx), var(--sy)) rotate(90deg) scale(0.4); }
      }

      /* Cool 8-bit sunglasses glint + drop-in */
      .wz-shades {
        position: absolute;
        left: 0;
        top: 0;
        width: 288px;
        height: 416px;
        image-rendering: pixelated;
        pointer-events: none;
      }

      .wz-shades-glint {
        animation: wz-shades-shine 4.2s steps(2) infinite;
      }

      @keyframes wz-shades-shine {
        0%, 78%, 100% { opacity: 0.92; }
        82%, 88% { opacity: 0.25; }
      }

      .wz-entrance .wz-shades {
        animation: wz-shades-drop 0.65s cubic-bezier(0.2, 1.3, 0.35, 1) 0.55s both;
      }

      @keyframes wz-shades-drop {
        0% { opacity: 0; transform: translateY(-44px); }
        100% { opacity: 1; transform: translateY(0); }
      }

      /* ---------- Wizard animations pack (scoped inside Shadow DOM) ---------- */
      .wz { position: relative; display: inline-block; line-height: 0; }
      .wz img { max-width: none; }

      .wz .L {
        position: absolute;
        left: 0;
        top: 0;
        width: 288px;
        height: 416px;
        image-rendering: pixelated;
        pointer-events: none;
      }

      .wz .g {
        position: absolute;
        left: 0;
        top: 0;
        width: 288px;
        height: 416px;
      }

      /* Idle / shared breathing loop */
      @keyframes wz-breathe {
        0%, 100% { transform: scale(1, 1); }
        40% { transform: scale(0.975, 1.05); }
        55% { transform: scale(0.985, 1.035); }
        72% { transform: scale(1.02, 0.98); }
        86% { transform: scale(1, 1); }
      }
      @keyframes wz-headbob {
        0%, 100% { transform: translateY(0) rotate(0); }
        40% { transform: translateY(-8px) rotate(-2deg); }
        55% { transform: translateY(-6px) rotate(-1.5deg); }
        72% { transform: translateY(2px) rotate(0.5deg); }
        86% { transform: translateY(0); }
      }
      @keyframes wz-hatwob {
        0%, 100% { transform: rotate(0); }
        45% { transform: translateY(-5px) rotate(-4deg); }
        62% { transform: translateY(-2px) rotate(2deg); }
        80% { transform: translateY(1px) rotate(-1deg); }
      }
      @keyframes wz-packbob {
        0%, 100% { transform: none; }
        50% { transform: translateY(-5px) rotate(3deg); }
        78% { transform: translateY(1px) rotate(-1deg); }
      }
      @keyframes wz-sway {
        0%, 100% { transform: rotate(0); }
        50% { transform: rotate(-1.5deg); }
      }
      @keyframes wz-shad {
        0%, 100% { transform: scaleX(1); }
        45% { transform: scaleX(0.94); }
      }
      @keyframes wz-blink {
        0%, 89.9% { opacity: 0; }
        90%, 94% { opacity: 1; }
        94.1%, 100% { opacity: 0; }
      }

      .wz .bodyg { transform-origin: 136px 336px; animation: wz-breathe 2.4s ease-in-out infinite; }
      .wz .headg { transform-origin: 136px 184px; animation: wz-headbob 2.4s ease-in-out infinite; }
      .wz .hat { transform-origin: 136px 128px; animation: wz-hatwob 2.4s ease-in-out 0.12s infinite; }
      .wz .pack { transform-origin: 200px 184px; animation: wz-packbob 2.4s ease-in-out 0.15s infinite; }
      .wz .staffg { transform-origin: 84px 392px; animation: wz-sway 2.4s ease-in-out infinite; }
      .wz .shadow { transform-origin: 128px 400px; animation: wz-shad 2.4s ease-in-out infinite; }
      .wz .blink { opacity: 0; animation: wz-blink 4.2s linear infinite; }

      /* Happy wave loop */
      @keyframes wz-wave-shake { 0%, 100% { transform: rotate(-2.5deg); } 50% { transform: rotate(2.5deg); } }
      @keyframes wz-wave-pump { 0%, 100% { transform: scale(1.03, 0.97); } 50% { transform: scale(0.98, 1.025); } }
      @keyframes wz-wave-headx { 0%, 100% { transform: translateY(1px) rotate(5deg); } 50% { transform: translateY(-3px) rotate(-5deg); } }
      @keyframes wz-wave-hatx { 0%, 100% { transform: rotate(-5deg); } 50% { transform: translateY(-4px) rotate(6deg); } }
      @keyframes wz-wave-packx { 0%, 100% { transform: translateY(1px) rotate(-4deg); } 50% { transform: translateY(-4px) rotate(5deg); } }
      @keyframes wz-wave-shadx { 0%, 100% { transform: scaleX(1.03); } 50% { transform: scaleX(0.97); } }
      @keyframes wz-wave-staffx { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } }
      @keyframes wz-wave-wav { to { background-position: -2304px 0; } }

      .wz-wave .wave .swy { transform-origin: 136px 400px; animation: wz-wave-shake 0.36s ease-in-out infinite; }
      .wz-wave .wave .sq { transform-origin: 136px 400px; animation: wz-wave-pump 0.18s ease-in-out infinite; }
      .wz-wave .wave .headg { animation: wz-wave-headx 0.36s ease-in-out 0.04s infinite; }
      .wz-wave .wave .hat { animation: wz-wave-hatx 0.36s ease-in-out 0.08s infinite; }
      .wz-wave .wave .pack { animation: wz-wave-packx 0.36s ease-in-out 0.1s infinite; }
      .wz-wave .wave .shadow { animation: wz-wave-shadx 0.36s ease-in-out infinite; }
      .wz-wave .wave .staffg { transform-origin: 84px 392px; animation: wz-wave-staffx 0.36s ease-in-out 0.06s infinite; }
      .wz-wave .wave .bodyg { animation: none; }
      .wz-wave .arm8 {
        position: absolute;
        left: 0;
        top: 0;
        width: 288px;
        height: 416px;
        image-rendering: pixelated;
        background-position: 0 0;
        background-size: 2304px 416px;
        background-repeat: no-repeat;
        animation: wz-wave-wav 0.36s steps(8) infinite;
      }
      .wz-wave .armR { background-image: url("${waveRight}"); }
      .wz-wave .armL { background-image: url("${waveLeft}"); animation-delay: -0.18s; }

      /* Poke jump reaction */
      @keyframes wz-poke-jumpY {
        0%, 14% { transform: translateY(0); animation-timing-function: cubic-bezier(0.15, 0.7, 0.35, 1); }
        46% { transform: translateY(-100px); animation-timing-function: cubic-bezier(0.55, 0, 0.85, 0.45); }
        70% { transform: translateY(0); animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
        79% { transform: translateY(-12px); animation-timing-function: cubic-bezier(0.55, 0, 0.85, 0.45); }
        87%, 100% { transform: translateY(0); }
      }
      @keyframes wz-poke-squash {
        0% { transform: none; }
        12% { transform: scale(1.14, 0.84); }
        20% { transform: scale(0.9, 1.12); }
        36% { transform: none; }
        62% { transform: scale(0.95, 1.07); }
        70% { transform: scale(1.16, 0.84); }
        78% { transform: scale(0.97, 1.04); }
        86% { transform: scale(1.03, 0.97); }
        94%, 100% { transform: none; }
      }
      @keyframes wz-poke-spin { 0%, 18% { transform: none; } 46% { transform: rotate(-7deg); } 66% { transform: rotate(2deg); } 76%, 100% { transform: none; } }
      @keyframes wz-poke-kickL {
        0%, 16% { transform: none; }
        28% { transform: translateY(-6px) rotate(22deg); }
        40% { transform: translateY(-8px) rotate(-12deg); }
        52% { transform: translateY(-8px) rotate(18deg); }
        63% { transform: translateY(-2px) rotate(-4deg); }
        70%, 100% { transform: none; }
      }
      @keyframes wz-poke-kickR {
        0%, 16% { transform: none; }
        28% { transform: translateY(-6px) rotate(-20deg); }
        40% { transform: translateY(-8px) rotate(14deg); }
        52% { transform: translateY(-8px) rotate(-18deg); }
        63% { transform: translateY(-2px) rotate(5deg); }
        70%, 100% { transform: none; }
      }
      @keyframes wz-poke-armfl {
        0%, 13% { opacity: 0; background-position: 0 0; }
        14% { opacity: 1; background-position: 0 0; }
        17% { background-position: -288px 0; }
        20% { background-position: -576px 0; }
        23% { background-position: -864px 0; }
        26% { background-position: -1152px 0; }
        30% { background-position: -1440px 0; }
        44% { background-position: -1152px 0; }
        48% { background-position: -1440px 0; }
        52% { background-position: -1152px 0; }
        56% { background-position: -1440px 0; }
        62% { background-position: -1152px 0; }
        65% { background-position: -864px 0; }
        68% { background-position: -576px 0; }
        71% { background-position: -288px 0; }
        74% { opacity: 1; background-position: 0 0; }
        76%, 100% { opacity: 0; }
      }
      @keyframes wz-poke-armhide { 0%, 13% { opacity: 1; } 14%, 75% { opacity: 0; } 76%, 100% { opacity: 1; } }
      @keyframes wz-poke-patchshow { 0%, 16% { opacity: 0; } 17%, 70% { opacity: 1; } 71%, 100% { opacity: 0; } }
      @keyframes wz-poke-staffj { 0%, 16% { transform: none; } 46% { transform: rotate(-12deg); } 68% { transform: rotate(3deg); } 80%, 100% { transform: none; } }
      @keyframes wz-poke-hatfly {
        0%, 14% { transform: none; }
        36% { transform: translateY(-36px) rotate(-16deg); }
        52% { transform: translateY(-58px) rotate(14deg); }
        70% { transform: translateY(-10px) rotate(-8deg); }
        80% { transform: translateY(4px) rotate(3deg); }
        90% { transform: translateY(-2px); }
        100% { transform: none; }
      }
      @keyframes wz-poke-shadesfly {
        0%, 12% { transform: none; opacity: 1; }
        34% { transform: translateY(-28px) rotate(10deg); opacity: 1; }
        54% { transform: translateY(-40px) rotate(-12deg); opacity: 1; }
        74% { transform: translateY(-6px) rotate(4deg); opacity: 1; }
        86%, 100% { transform: none; opacity: 1; }
      }
      @keyframes wz-poke-shadj { 0%, 14% { transform: none; } 46% { transform: scaleX(0.5); opacity: 0.45; } 70% { transform: scaleX(1.18); } 84%, 100% { transform: none; } }
      @keyframes wz-poke-face { 0% { opacity: 0; } 8%, 90% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes wz-poke-burst {
        0%, 18% { opacity: 0; transform: scale(0.3); }
        30% { opacity: 1; }
        70% { opacity: 1; transform: translate(var(--dx), var(--dy)) rotate(90deg); }
        100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 24px)) scale(0.5) rotate(180deg); }
      }
      @keyframes wz-poke-bang {
        0% { opacity: 0; transform: scale(0.2); }
        12% { opacity: 1; transform: scale(1.3); }
        22%, 80% { opacity: 1; transform: scale(1); }
        100% { opacity: 0; transform: translateY(-14px); }
      }

      .wz-poke .jarm {
        position: absolute;
        left: 0;
        top: 0;
        width: 288px;
        height: 416px;
        image-rendering: pixelated;
        pointer-events: none;
        opacity: 0;
        background: url("${jumpArm}") 0 0 / 1728px 416px no-repeat;
      }
      .wz-poke .patch { opacity: 0; }
      .wz-poke .star, .wz-poke .bang, .wz-poke .face { opacity: 0; }
      .wz-poke .on .fig { animation: wz-poke-jumpY 1.3s linear; }
      .wz-poke .on .sq { transform-origin: 136px 400px; animation: wz-poke-squash 1.3s ease-in-out; }
      .wz-poke .on .spin { transform-origin: 136px 260px; animation: wz-poke-spin 1.3s ease-in-out; }
      .wz-poke .on .legL { transform-origin: 124px 344px; animation: wz-poke-kickL 1.3s ease-in-out; }
      .wz-poke .on .legR { transform-origin: 156px 344px; animation: wz-poke-kickR 1.3s ease-in-out; }
      .wz-poke .on .jarm { animation: wz-poke-armfl 1.3s step-end; }
      .wz-poke .on .armrest { animation: wz-poke-armhide 1.3s step-end; }
      .wz-poke .on .patch { animation: wz-poke-patchshow 1.3s step-end; }
      .wz-poke .on .stafj { transform-origin: 84px 280px; animation: wz-poke-staffj 1.3s ease-in-out; }
      .wz-poke .on .hatg { transform-origin: 136px 128px; animation: wz-poke-hatfly 1.3s ease-in-out; }
      .wz-poke .on .wz-shades { transform-origin: 120px 160px; animation: wz-poke-shadesfly 1.3s ease-in-out; }
      .wz-poke .on .shadow { animation: wz-poke-shadj 1.3s ease-in-out; }
      .wz-poke .on .face { animation: wz-poke-face 1.2s linear; }
      .wz-poke .on .star { animation: wz-poke-burst 0.9s ease-out; }
      .wz-poke .on .bang { transform-origin: 24px 64px; animation: wz-poke-bang 1s ease-out; }

      /* Entrance dust puff pop-in */
      .wz-entrance .puff {
        position: absolute;
        image-rendering: pixelated;
        opacity: 0;
        pointer-events: none;
        animation-duration: 3.4s;
        animation-iteration-count: 1;
        animation-fill-mode: forwards;
        animation-timing-function: cubic-bezier(0.25, 0.7, 0.35, 1);
      }
      .wz-entrance .star { opacity: 0; }
      .wz-entrance .pop { transform-origin: 136px 400px; }
      @keyframes wz-entrance-puffin {
        0% { opacity: 0; transform: translate(0, 0) scale(0); }
        1% { opacity: 1; transform: translate(0, 0) scale(0.3); }
        6% { transform: translate(0, 0) scale(1.12); }
        11% { transform: translate(calc(var(--dx) * 0.15), calc(var(--dy) * 0.15)) scale(1); }
        30% { opacity: 1; transform: translate(calc(var(--dx) * 0.8), calc(var(--dy) * 0.8)) scale(0.45); }
        38%, 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0); }
      }
      @keyframes wz-entrance-popin {
        0%, 9.9% { opacity: 0; transform: scale(0.3); }
        10% { opacity: 1; transform: translateY(-10px) scale(0.55, 1.25); }
        17% { transform: translateY(-48px) scale(0.92, 1.1); }
        25% { transform: translateY(0) scale(1.18, 0.82); }
        31% { transform: translateY(-10px) scale(0.95, 1.06); }
        37% { transform: scale(1.03, 0.97); }
        43%, 100% { opacity: 1; transform: none; }
      }
      @keyframes wz-entrance-burst {
        0%, 10% { opacity: 0; transform: scale(0.3); }
        13% { opacity: 1; }
        30% { opacity: 1; transform: translate(var(--dx), var(--dy)) rotate(90deg); }
        38%, 100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 24px)) scale(0.4) rotate(180deg); }
      }
      .wz-entrance .enter .pop { animation: wz-entrance-popin 3.4s ease-in-out forwards; }
      .wz-entrance .enter .puff { animation-name: wz-entrance-puffin; }
      .wz-entrance .enter .star { animation: wz-entrance-burst 3.4s ease-out forwards; }

      /* Exit dust puff vanish */
      .wz-exit .puff {
        position: absolute;
        image-rendering: pixelated;
        opacity: 0;
        pointer-events: none;
        animation-duration: 2.6s;
        animation-iteration-count: 1;
        animation-fill-mode: forwards;
        animation-timing-function: cubic-bezier(0.25, 0.7, 0.35, 1);
      }
      .wz-exit .star { opacity: 0; }
      .wz-exit .pop { transform-origin: 136px 400px; }
      @keyframes wz-exit-puffout {
        0%, 15% { opacity: 0; transform: translate(0, 0) scale(0); }
        16% { opacity: 1; transform: translate(0, 0) scale(0.3); }
        25% { transform: translate(0, 0) scale(1.14); }
        31%, 56% { transform: translate(0, 0) scale(1); }
        65% { transform: translate(calc(var(--dx) * 0.15), calc(var(--dy) * 0.15)) scale(0.92); }
        88% { opacity: 1; transform: translate(calc(var(--dx) * 0.8), calc(var(--dy) * 0.8)) scale(0.45); }
        100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0); }
      }
      @keyframes wz-exit-popout {
        0% { opacity: 1; transform: none; }
        11% { transform: scale(1.12, 0.88); }
        19% { transform: scale(0.96, 1.05); }
        25% { transform: none; }
        44.9% { opacity: 1; transform: none; }
        45%, 100% { opacity: 0; transform: none; }
      }
      @keyframes wz-exit-burst {
        0%, 45% { opacity: 0; transform: scale(0.3); }
        49% { opacity: 1; }
        75% { opacity: 1; transform: translate(var(--dx), var(--dy)) rotate(90deg); }
        88%, 100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 24px)) scale(0.4) rotate(180deg); }
      }
      .wz-exit .run .pop { animation: wz-exit-popout 2.6s ease-in-out forwards; }
      .wz-exit .run .puff { animation-name: wz-exit-puffout; }
      .wz-exit .run .star { animation: wz-exit-burst 2.6s ease-out forwards; }

      @media (prefers-reduced-motion: reduce) {
        .nm-wizard-anchor,
        .nm-wizard-flip,
        .nm-wz-bubble {
          transition: none !important;
        }
        .wz, .wz *, .nm-wz-xp, .nm-wz-spark {
          animation: none !important;
        }
      }
    `;
  }

  function imgTag(filename, className = "L") {
    return `<img class="${className}" src="${resolveAssetUrl(filename)}" alt="">`;
  }

  // Pixel-aligned 8-bit Deal-With-It sunglasses mapped onto the 36x52 wizard grid
  // where eyes sit at native pixels (13, 20) and (16, 20).
  function shadesSvg() {
    return `
      <svg class="wz-shades" viewBox="0 0 36 52" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="11" y="19" width="10" height="1" fill="#17141F"/>
        <rect x="12" y="20" width="3" height="2" fill="#17141F"/>
        <rect x="15" y="20" width="1" height="1" fill="#17141F"/>
        <rect x="16" y="20" width="3" height="2" fill="#17141F"/>
        <g class="wz-shades-glint">
          <rect x="12" y="20" width="1" height="1" fill="#FFF3C4"/>
          <rect x="13" y="21" width="1" height="1" fill="#38BDF8"/>
          <rect x="16" y="20" width="1" height="1" fill="#FFF3C4"/>
          <rect x="17" y="21" width="1" height="1" fill="#38BDF8"/>
        </g>
      </svg>
    `;
  }

  function starSvg(fill) {
    return `<svg width="30" height="30" viewBox="0 0 5 5" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0h1v2h2v1H3v2H2V3H0V2h2z" fill="${fill}"/></svg>`;
  }

  function buildPuffsMarkup() {
    return PUFF_SPECS.map(
      ([file, left, top, size, dx, dy, delay]) =>
        `<img class="puff" src="${resolveAssetUrl(file)}" alt="" style="left:${left}px;top:${top}px;width:${size}px;height:${size}px;--dx:${dx}px;--dy:${dy}px;animation-delay:${delay}s">`,
    ).join("");
  }

  function buildStarsMarkup(specs, top) {
    return specs
      .map(
        ([dx, dy, color]) =>
          `<div class="star" style="position:absolute;left:121px;top:${top}px;width:30px;height:30px;--dx:${dx}px;--dy:${dy}px">${starSvg(color)}</div>`,
      )
      .join("");
  }

  function baseWizardBodyMarkup() {
    return `
      ${imgTag("shadow.png", "L shadow")}
      <div class="g bodyg">
        ${imgTag("pack.png", "L pack")}
        ${imgTag("body.png")}
        ${imgTag("arm.png")}
      </div>
      ${imgTag("legs.png")}
      <div class="g staffg">${imgTag("staff.png")}</div>
      <div class="g headg">
        ${imgTag("head.png")}
        ${imgTag("blink.png", "L blink")}
        ${shadesSvg()}
        ${imgTag("hat.png", "L hat")}
      </div>
    `;
  }

  function buildModeMarkup(mode) {
    if (mode === "wave") {
      return `
        <div class="wz wz-wave">
          <div class="wave" style="position:relative;width:288px;height:416px;flex:none">
            ${imgTag("shadow.png", "L shadow")}
            <div class="g fig"><div class="g sq"><div class="g swy">
              <div class="g bodyg">
                ${imgTag("pack.png", "L pack")}
                ${imgTag("body.png")}
                ${imgTag("patch.png")}
              </div>
              ${imgTag("leg-left.png", "L legL")}
              ${imgTag("leg-right.png", "L legR")}
              <div class="g staffg">${imgTag("staff-planted.png")}</div>
              <div class="g headg">
                ${imgTag("head.png")}
                ${imgTag("happy.png")}
                ${imgTag("hat.png", "L hat")}
              </div>
              <div class="arm8 armL" aria-hidden="true"></div>
              <div class="arm8 armR" aria-hidden="true"></div>
            </div></div></div>
          </div>
        </div>
      `;
    }

    if (mode === "poke") {
      return `
        <div class="wz wz-poke">
          <div class="poke-stage on" style="position:relative;width:288px;height:416px;flex:none">
            ${imgTag("shadow.png", "L shadow")}
            <div class="g fig"><div class="g sq"><div class="g spin">
              <div class="g bodyg">
                ${imgTag("pack.png", "L pack")}
                ${imgTag("body.png")}
                ${imgTag("patch.png", "L patch")}
                ${imgTag("arm.png", "L armrest")}
              </div>
              ${imgTag("leg-left.png", "L legL")}
              ${imgTag("leg-right.png", "L legR")}
              <div class="g staffg"><div class="g stafj">${imgTag("staff.png")}</div></div>
              <div class="g headg">
                ${imgTag("head.png")}
                ${imgTag("blink.png", "L blink")}
                ${imgTag("happy.png", "L face")}
                ${shadesSvg()}
                <div class="g hatg">${imgTag("hat.png", "L hat")}</div>
              </div>
              <div class="jarm" aria-hidden="true"></div>
            </div></div></div>
            ${buildStarsMarkup(POKE_STARS, 120)}
            <div class="bang" style="position:absolute;left:196px;top:-40px;width:48px;height:64px">
              <svg width="48" height="64" viewBox="0 0 6 8" shape-rendering="crispEdges" aria-hidden="true">
                <path d="M1 0h4v1h1v5H5v1H4v1H3V7H1V6H0V1h1z" fill="#FFF3C4"/>
                <path d="M2 1h2v3H2zM2 5h2v1H2z" fill="#3A1D18"/>
              </svg>
            </div>
          </div>
        </div>
      `;
    }

    if (mode === "entrance") {
      return `
        <div class="wz wz-entrance">
          <div class="enter" style="position:relative;width:288px;height:416px;flex:none">
            <div class="g pop">${baseWizardBodyMarkup()}</div>
            ${buildPuffsMarkup()}
            ${buildStarsMarkup(CLOUD_STARS, 200)}
          </div>
        </div>
      `;
    }

    if (mode === "exit") {
      return `
        <div class="wz wz-exit">
          <div class="exit run" style="position:relative;width:288px;height:416px;flex:none">
            <div class="g pop">${baseWizardBodyMarkup()}</div>
            ${buildPuffsMarkup()}
            ${buildStarsMarkup(CLOUD_STARS, 200)}
          </div>
        </div>
      `;
    }

    return `
      <div class="wz wz-idle">
        <div style="position:relative;width:288px;height:416px;flex:none">
          ${baseWizardBodyMarkup()}
        </div>
      </div>
    `;
  }

  function createWizardCompanion(shadowRoot) {
    const layout = root.NukemarsWizardLayout;
    const style = document.createElement("style");
    style.textContent = buildWizardCss();
    shadowRoot.appendChild(style);

    const anchorEl = document.createElement("div");
    anchorEl.className = "nm-wizard-anchor";

    const bubbleEl = document.createElement("div");
    bubbleEl.className = "nm-wz-bubble";

    const xpEl = document.createElement("div");
    xpEl.className = "nm-wz-xp";

    const sparklesEl = document.createElement("div");
    sparklesEl.className = "nm-wz-sparkles";
    sparklesEl.innerHTML = [
      [-46, -24, "#FFC53D"],
      [48, -28, "#38BDF8"],
      [-36, 32, "#FFF3C4"],
      [42, 26, "#FFC53D"],
    ]
      .map(
        ([sx, sy, color]) =>
          `<span class="nm-wz-spark" style="--sx:${sx}px;--sy:${sy}px"><svg width="10" height="10" viewBox="0 0 5 5" shape-rendering="crispEdges"><path d="M2 0h1v2h2v1H3v2H2V3H0V2h2z" fill="${color}"/></svg></span>`,
      )
      .join("");

    const hitboxEl = document.createElement("button");
    hitboxEl.type = "button";
    hitboxEl.className = "nm-wizard-hitbox";
    hitboxEl.setAttribute("aria-label", "Poke your quest wizard");

    const flipEl = document.createElement("div");
    flipEl.className = "nm-wizard-flip";

    const scaleEl = document.createElement("div");
    scaleEl.className = "nm-wizard-scale";

    flipEl.appendChild(scaleEl);
    hitboxEl.appendChild(flipEl);
    anchorEl.appendChild(sparklesEl);
    anchorEl.appendChild(bubbleEl);
    anchorEl.appendChild(xpEl);
    anchorEl.appendChild(hitboxEl);
    shadowRoot.appendChild(anchorEl);

    let visible = false;
    let currentMode = "idle";
    let docked = true;
    let currentPos = { x: 0, y: 0 };
    let quipCounter = 0;
    let glidingUntil = 0;

    let modeTimerId = null;
    let speechTimerId = null;
    let exitTimerId = null;
    let trackingTimerId = null;

    function clearTimers() {
      if (modeTimerId !== null) {
        clearTimeout(modeTimerId);
        modeTimerId = null;
      }
      if (exitTimerId !== null) {
        clearTimeout(exitTimerId);
        exitTimerId = null;
      }
      if (trackingTimerId !== null) {
        clearTimeout(trackingTimerId);
        trackingTimerId = null;
      }
      glidingUntil = 0;
    }

    function viewportSize() {
      return { width: window.innerWidth, height: window.innerHeight };
    }

    function applyPlacement(placement, immediate) {
      const movedDistance = Math.hypot(placement.x - currentPos.x, placement.y - currentPos.y);
      const stillGliding = immediate && Date.now() < glidingUntil;

      if (stillGliding && movedDistance < 2) {
        return;
      }

      currentPos = { x: placement.x, y: placement.y };

      if (immediate && !stillGliding) {
        anchorEl.classList.add("is-tracking");
      } else if (!immediate) {
        anchorEl.classList.remove("is-tracking");
        if (trackingTimerId !== null) clearTimeout(trackingTimerId);
        glidingUntil = Date.now() + 480;
        trackingTimerId = setTimeout(() => {
          anchorEl.classList.add("is-tracking");
          trackingTimerId = null;
        }, 480);
      }

      anchorEl.classList.toggle("is-facing-right", placement.facing === "right");
      bubbleEl.classList.toggle("is-below", placement.bubblePlacement === "below");
      anchorEl.style.transform = `translate3d(${placement.x}px, ${placement.y}px, 0)`;

      if (!immediate && visible && movedDistance > 90) {
        triggerArrivalSparkles();
      }
    }

    function triggerArrivalSparkles() {
      sparklesEl.classList.remove("is-bursting");
      void sparklesEl.offsetWidth;
      sparklesEl.classList.add("is-bursting");
    }

    function triggerXpPop(text) {
      xpEl.textContent = text;
      xpEl.classList.remove("is-popping");
      void xpEl.offsetWidth;
      xpEl.classList.add("is-popping");
    }

    function showSpeech(text, durationMs = 3800) {
      if (!text) return;
      bubbleEl.textContent = text;
      bubbleEl.classList.add("is-shown");
      if (speechTimerId !== null) {
        clearTimeout(speechTimerId);
        speechTimerId = null;
      }
      if (durationMs > 0) {
        speechTimerId = setTimeout(() => {
          bubbleEl.classList.remove("is-shown");
          speechTimerId = null;
        }, durationMs);
      }
    }

    function setMode(mode, returnToIdleAfterMs = 0) {
      if (modeTimerId !== null) {
        clearTimeout(modeTimerId);
        modeTimerId = null;
      }
      currentMode = mode;
      scaleEl.innerHTML = buildModeMarkup(mode);

      if (returnToIdleAfterMs > 0) {
        modeTimerId = setTimeout(() => {
          modeTimerId = null;
          if (visible && currentMode === mode) {
            currentMode = "idle";
            scaleEl.innerHTML = buildModeMarkup("idle");
          }
        }, returnToIdleAfterMs);
      }
    }

    function nextQuip(eventKind, action) {
      quipCounter += 1;
      return layout.pickWizardQuip(eventKind, action, quipCounter - 1);
    }

    function summon(options = {}) {
      if (exitTimerId !== null) {
        clearTimeout(exitTimerId);
        exitTimerId = null;
      }
      const speech = options.speech || nextQuip("entrance");
      if (visible && currentMode !== "exit") {
        if (options.speech) showSpeech(options.speech, 3200);
        return;
      }

      docked = true;
      const dockPos = layout.computeDockPosition(viewportSize(), WIZARD_SIZE);
      applyPlacement(dockPos, true);
      visible = true;
      anchorEl.classList.add("is-visible");
      setMode("entrance", 1900);
      showSpeech(speech, 3600);
    }

    function moveToTarget(targetRect, options = {}) {
      if (!targetRect) return;
      if (exitTimerId !== null) {
        clearTimeout(exitTimerId);
        exitTimerId = null;
      }

      const placement = layout.computeWizardPlacement(targetRect, viewportSize(), WIZARD_SIZE);
      const isFreshSummon = !visible || currentMode === "exit";

      docked = false;
      if (isFreshSummon) {
        applyPlacement(placement, true);
        visible = true;
        anchorEl.classList.add("is-visible");
        setMode("entrance", 1600);
      } else {
        applyPlacement(placement, Boolean(options.immediate));
        if (!options.immediate) {
          const desiredMode = options.mode || (options.action === "click" ? "wave" : "idle");
          if (desiredMode === "wave") {
            setMode("wave", 1650);
          } else if (desiredMode === "poke") {
            setMode("poke", 1400);
          } else if (currentMode !== "idle") {
            setMode("idle");
          }
        }
      }

      if (!options.immediate) {
        const speech =
          options.speech ||
          nextQuip(options.eventKind || "highlight", options.action || "click");
        showSpeech(speech, 4000);
      }
    }

    function returnToDock(options = {}) {
      if (!visible || currentMode === "exit") return;
      docked = true;
      const dockPos = layout.computeDockPosition(viewportSize(), WIZARD_SIZE);
      applyPlacement(dockPos, Boolean(options.immediate));
      if (currentMode !== "poke") {
        setMode("idle");
      }
      if (options.speech) {
        showSpeech(options.speech, 2800);
      }
    }

    function celebrate(options = {}) {
      if (!visible || currentMode === "exit") {
        summon();
      }
      setMode("poke", 1450);
      triggerXpPop(options.xpText || "+10 XP");
      showSpeech(options.speech || nextQuip("confirmed"), 2600);
    }

    function poke() {
      if (!visible || currentMode === "exit") return;
      setMode("poke", 1450);
      showSpeech(nextQuip("poke"), 2800);
    }

    function onScroll(direction) {
      if (!visible || currentMode === "exit") return;
      setMode("wave", 950);
      showSpeech(nextQuip("scroll", direction), 2000);
    }

    function dismiss() {
      if (!visible) return;
      clearTimers();
      showSpeech(nextQuip("exit"), 1800);
      setMode("exit");
      exitTimerId = setTimeout(() => {
        visible = false;
        docked = true;
        anchorEl.classList.remove("is-visible");
        bubbleEl.classList.remove("is-shown");
        scaleEl.innerHTML = "";
        exitTimerId = null;
      }, 2400);
    }

    function onViewportResize(activeTargetEl) {
      if (!visible || currentMode === "exit") return;
      if (!docked && activeTargetEl && document.contains(activeTargetEl)) {
        const rect = activeTargetEl.getBoundingClientRect();
        applyPlacement(layout.computeWizardPlacement(rect, viewportSize(), WIZARD_SIZE), true);
        return;
      }
      applyPlacement(layout.computeDockPosition(viewportSize(), WIZARD_SIZE), true);
    }

    hitboxEl.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      poke();
    });

    return {
      summon,
      moveToTarget,
      returnToDock,
      celebrate,
      poke,
      onScroll,
      dismiss,
      onViewportResize,
      isVisible: () => visible,
    };
  }

  root.NukemarsWizard = {
    WIZARD_SIZE,
    createWizardCompanion,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
