import type { ReactNode } from "react";
import { toRuns, type Palette } from "./Sprite";
import { CAR, CLOUD, CLOUD_SMALL, PAL } from "./sprites";

/*
 * An 8-bit Austrian side-scroller: Alps, Vienna on the hills (Stephansdom, Riesenrad),
 * and a red-white-red car on the Autobahn. Every layer is its own SVG with the same
 * viewBox, so the layers line up and each one repaints on its own.
 */

const W = 240;
const H = 120;

type Rect = [x: number, y: number, w: number, h: number, fill: string];

const COLORS = {
  sky: ["#7fc6ee", "#97d2f2", "#b3def5", "#d2ebf7"],
  sun: "#fff1a8",
  sunCore: "#ffe27a",
  farLit: "#9aaed3",
  farShade: "#7b90bd",
  snow: "#ffffff",
  snowShade: "#dbe3f2",
  midLit: "#4f8f76",
  midShade: "#3d735f",
  hill: "#69b85a",
  hillTop: "#94d872",
  tree: "#2f6b47",
  trunk: "#5b3a29",
  city: "#4b4f78",
  roof: "#5f6299",
  roofTile: "#e5b83b",
  gondola: "#e8323f",
  curb: "#d8d3df",
  road: "#3d3a4a",
  roadEdge: "#2b2836",
  dash: "#f4f1ea",
  post: "#ffffff",
};

/* ---------- small pixel helpers ---------- */

function disc(cx: number, cy: number, r: number, fill: string): Rect[] {
  const out: Rect[] = [];
  for (let dy = -r; dy <= r; dy += 1) {
    const half = Math.round(Math.sqrt(r * r - dy * dy));
    out.push([cx - half, cy + dy, half * 2 + 1, 1, fill]);
  }
  return out;
}

function line(x0: number, y0: number, x1: number, y1: number, fill: string): Rect[] {
  const out: Rect[] = [];
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    out.push([x, y, 1, 1, fill]);
    if (x === x1 && y === y1) {
      break;
    }
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
  return out;
}

function ring(cx: number, cy: number, r: number, fill: string): Rect[] {
  const out: Rect[] = [];
  let x = r;
  let y = 0;
  let err = 1 - r;
  while (x >= y) {
    for (const [px, py] of [
      [x, y],
      [y, x],
      [-y, x],
      [-x, y],
      [-x, -y],
      [-y, -x],
      [y, -x],
      [x, -y],
    ]) {
      out.push([cx + px, cy + py, 1, 1, fill]);
    }
    y += 1;
    if (err < 0) {
      err += 2 * y + 1;
    } else {
      x -= 1;
      err += 2 * (y - x) + 1;
    }
  }
  return out;
}

function sprite(rows: readonly string[], palette: Palette, ox: number, oy: number): Rect[] {
  return toRuns(rows, palette).map((run) => [ox + run.x, oy + run.y, run.w, 1, run.fill]);
}

/* ---------- mountains ---------- */

type Peak = { x: number; h: number; s: number };

function ridgeAt(peaks: Peak[], x: number) {
  let best = 0;
  let peak = peaks[0];
  let dxBest = 0;
  for (const p of peaks) {
    for (const shift of [-W, 0, W]) {
      const dx = x - (p.x + shift);
      const h = p.h - Math.abs(dx) * p.s;
      if (h > best) {
        best = h;
        peak = p;
        dxBest = dx;
      }
    }
  }
  return { h: Math.round(best + ((x * 13) % 7 === 0 ? 1 : 0)), peak, dx: dxBest };
}

function mountains(
  peaks: Peak[],
  base: number,
  lit: string,
  shade: string,
  snow?: { lit: string; shade: string; depth: number },
): Rect[] {
  const out: Rect[] = [];
  for (let x = 0; x < W; x += 1) {
    const { h, peak, dx } = ridgeAt(peaks, x);
    if (h <= 0) {
      continue;
    }
    const top = base - h;
    const isLit = dx < 0;
    const rock = isLit ? lit : shade;
    const snowLine = snow ? peak.h - snow.depth + ((x * 7) % 3) : Infinity;
    if (snow && h > snowLine) {
      const snowH = h - snowLine;
      out.push([x, top, 1, snowH, isLit ? snow.lit : snow.shade]);
      out.push([x, top + snowH, 1, h - snowH, rock]);
    } else {
      out.push([x, top, 1, h, rock]);
    }
  }
  return out;
}

const HILL_BASE = 101;

function hillHeight(x: number) {
  return Math.round(
    8 + 3 * Math.sin((2 * Math.PI * 2 * x) / W) + 2 * Math.sin((2 * Math.PI * 5 * x) / W + 1.3),
  );
}

function surface(x: number) {
  return HILL_BASE - hillHeight(((x % W) + W) % W);
}

const PINE = ["..t..", ".ttt.", "..t..", ".ttt.", "ttttt", "..b.."];

function stephansdom(x0: number): Rect[] {
  const by = Math.min(surface(x0), surface(x0 + 10), surface(x0 + 22));
  const c = COLORS.city;
  const out: Rect[] = [
    [x0 - 4, by - 14, 4, HILL_BASE - by + 14, c],
    [x0 - 3, by - 17, 2, 3, c],
    [x0, by - 8, 18, HILL_BASE - by + 8, c],
    [x0 + 18, by - 30, 5, HILL_BASE - by + 30, c],
    [x0 + 19, by - 37, 3, 7, c],
    [x0 + 20, by - 44, 1, 7, c],
  ];
  for (let i = 0; i < 5; i += 1) {
    out.push([x0 + 1 + i, by - 9 - i, 16 - 2 * i, 1, COLORS.roof]);
  }
  for (const [px, py] of [
    [x0 + 3, by - 9],
    [x0 + 7, by - 9],
    [x0 + 11, by - 9],
    [x0 + 15, by - 9],
    [x0 + 5, by - 10],
    [x0 + 9, by - 10],
    [x0 + 13, by - 10],
    [x0 + 7, by - 11],
    [x0 + 11, by - 11],
    [x0 + 9, by - 12],
  ]) {
    out.push([px, py, 1, 1, COLORS.roofTile]);
  }
  out.push([x0 + 20, by - 24, 1, 3, COLORS.roof]);
  return out;
}

function riesenrad(cx: number): Rect[] {
  const gy = surface(cx);
  const r = 11;
  const cy = gy - 17;
  const c = COLORS.city;
  const out: Rect[] = [...line(cx, cy, cx - 8, gy, c), ...line(cx, cy, cx + 8, gy, c)];
  const points: [number, number][] = [];
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    points.push([cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r)]);
  }
  for (const [px, py] of points) {
    out.push(...line(cx, cy, px, py, c));
  }
  out.push(...ring(cx, cy, r, c));
  out.push([cx - 1, cy - 1, 3, 3, c]);
  for (const [px, py] of points) {
    out.push([px - 1, py + 1, 3, 2, COLORS.gondola]);
  }
  out.push([cx - 9, gy, 19, HILL_BASE - gy, c]);
  return out;
}

function hills(): Rect[] {
  const out: Rect[] = [];
  for (let x = 0; x < W; x += 1) {
    const top = surface(x);
    out.push([x, top, 1, 1, COLORS.hillTop]);
    out.push([x, top + 1, 1, HILL_BASE - top - 1, COLORS.hill]);
  }
  return out;
}

function trees(): Rect[] {
  const palette = { t: COLORS.tree, b: COLORS.trunk };
  return [12, 22, 31, 104, 112, 121, 178, 196, 205, 226].flatMap((x) =>
    sprite(PINE, palette, x, surface(x + 2) - 5),
  );
}

/* ---------- layers (computed once) ---------- */

function sky(): Rect[] {
  const [a, b, c, d] = COLORS.sky;
  return [
    [0, 0, W, 26, a],
    [0, 26, W, 22, b],
    [0, 48, W, 20, c],
    [0, 68, W, H - 68, d],
    ...disc(198, 22, 9, COLORS.sun),
    ...disc(198, 22, 7, COLORS.sunCore),
  ];
}

const SKY = sky();

const FAR = mountains(
  [
    { x: 18, h: 46, s: 0.9 },
    { x: 58, h: 30, s: 1.1 },
    { x: 98, h: 55, s: 0.85 },
    { x: 148, h: 38, s: 1 },
    { x: 194, h: 50, s: 0.9 },
    { x: 228, h: 30, s: 1.2 },
  ],
  94,
  COLORS.farLit,
  COLORS.farShade,
  { lit: COLORS.snow, shade: COLORS.snowShade, depth: 11 },
);

const MID = mountains(
  [
    { x: 6, h: 18, s: 0.7 },
    { x: 44, h: 24, s: 0.8 },
    { x: 86, h: 16, s: 0.6 },
    { x: 130, h: 26, s: 0.75 },
    { x: 172, h: 18, s: 0.7 },
    { x: 214, h: 22, s: 0.8 },
  ],
  99,
  COLORS.midLit,
  COLORS.midShade,
);

const NEAR: Rect[] = [...stephansdom(62), ...riesenrad(150), ...hills(), ...trees()];

const ROAD: Rect[] = [
  [0, HILL_BASE, W, 1, COLORS.curb],
  [0, HILL_BASE + 1, W, H - HILL_BASE - 1, COLORS.road],
  [0, H - 2, W, 2, COLORS.roadEdge],
];

const DASHES: Rect[] = Array.from({ length: (W + 32) / 16 }, (_, i) => [i * 16, 104, 8, 1, COLORS.dash]);

const POSTS: Rect[] = Array.from({ length: (W + 96) / 48 }, (_, i) => i * 48 + 20).flatMap(
  (x): Rect[] => [
    [x, 95, 2, 6, COLORS.post],
    [x, 96, 2, 1, PAL.k],
    [x, 97, 1, 1, "#ff9d2e"],
  ],
);

const CAR_RECTS = sprite(CAR, PAL, 0, 0);
const CLOUD_RECTS = sprite(CLOUD, PAL, 0, 0);
const CLOUD_SMALL_RECTS = sprite(CLOUD_SMALL, PAL, 0, 0);

/* ---------- rendering ---------- */

function Rects({ rects }: { rects: Rect[] }) {
  return (
    <>
      {rects.map(([x, y, w, h, fill], index) => (
        <rect key={index} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </>
  );
}

function Layer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      className={className ? `scene-layer ${className}` : "scene-layer"}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMinYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

function Tiled({ rects, className }: { rects: Rect[]; className: string }) {
  return (
    <g className={`scroll ${className}`}>
      <Rects rects={rects} />
      <g transform={`translate(${W} 0)`}>
        <Rects rects={rects} />
      </g>
    </g>
  );
}

export function HeroScene() {
  return (
    <div className="scene" aria-hidden="true">
      <Layer>
        <Rects rects={SKY} />
      </Layer>
      <Layer>
        <g className="cloud cloud-a" style={{ translate: "0 12px" }}>
          <Rects rects={CLOUD_RECTS} />
        </g>
        <g className="cloud cloud-b" style={{ translate: "0 32px" }}>
          <Rects rects={CLOUD_SMALL_RECTS} />
        </g>
        <g className="cloud cloud-c" style={{ translate: "0 4px" }}>
          <Rects rects={CLOUD_RECTS} />
        </g>
      </Layer>
      <Layer>
        <Tiled rects={FAR} className="scroll-far" />
      </Layer>
      <Layer>
        <Tiled rects={MID} className="scroll-mid" />
      </Layer>
      <Layer>
        <Tiled rects={NEAR} className="scroll-near" />
      </Layer>
      <Layer>
        <Rects rects={ROAD} />
        <g className="scroll scroll-posts">
          <Rects rects={POSTS} />
        </g>
        <g className="scroll scroll-dashes">
          <Rects rects={DASHES} />
        </g>
      </Layer>
      <Layer>
        <g transform="translate(14 106)">
          <g className="car">
            <Rects rects={CAR_RECTS} />
          </g>
        </g>
      </Layer>
    </div>
  );
}
