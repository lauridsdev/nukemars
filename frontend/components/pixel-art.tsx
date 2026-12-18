// Tiny pixel sprites, drawn from character grids. Each char maps to a palette color, "." is empty.

type Palette = Record<string, string>;

const P: Palette = {
  k: "#16142b", // ink
  r: "#e4002b", // red
  R: "#b30022",
  w: "#ffffff",
  g: "#ffc23d", // gold
  m: "#2bd9a0", // mint
  s: "#8ad3ff", // sky
  y: "#9a96b0", // grey
  b: "#7a4a2a", // brown
  c: "#fdeed3", // cream
};

export function PixelArt({
  rows,
  size = 4,
  className,
  title,
  palette = P,
}: {
  rows: string[];
  size?: number;
  className?: string;
  title?: string;
  palette?: Palette;
}) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w * size}
      height={h * size}
      className={`pixelated ${className ?? ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          ch === "." || !palette[ch] ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={palette[ch]} />
          ),
        ),
      )}
    </svg>
  );
}

export const SPRITES: Record<string, string[]> = {
  car: [
    "....kkkkkk....",
    "...krrrrrrk...",
    "..krsskssrrk..",
    ".kkrsskssrrkk.",
    "krrrrrrrrrrrrk",
    "krwrrrrrrrrgrk",
    "kkkkkkkkkkkkkk",
    "..kyk....kyk..",
    "...k......k...",
  ],
  rings: [
    "...........",
    "..ggg.ggg..",
    ".g...g...g.",
    "g...g.g...g",
    "g...g.g...g",
    "g...g.g...g",
    ".g...g...g.",
    "..ggg.ggg..",
  ],
  passport: [
    "kkkkkkkk",
    "kRRRRRRk",
    "kRRggRRk",
    "kRgRRgRk",
    "kRRggRRk",
    "kRRRRRRk",
    "kRgggRRk",
    "kRRRRRRk",
    "kkkkkkkk",
  ],
  house: [
    "....kk....",
    "...krrk...",
    "..krrrrk..",
    ".krrrrrrk.",
    "kkkkkkkkkk",
    ".kcccccck.",
    ".kcsckcck.",
    ".kcsckcck.",
    ".kcccbcck.",
    ".kkkkkkkk.",
  ],
  train: [
    ".kkkkkkkkk.",
    "kmmmmmmmmmk",
    "kmsskmsskmk",
    "kmsskmsskmk",
    "kmmmmmmmmmk",
    "kmmmmmmmmmk",
    ".kkkkkkkkk.",
    "..kyk.kyk..",
  ],
  licence: [
    "kkkkkkkkkkk",
    "kcccccccgck",
    "kcyyckkkcck",
    "kcyycccccck",
    "kcyyckkkcck",
    "kccccccccck",
    "kkkkkkkkkkk",
  ],
  lock: [
    "..kkkk..",
    ".k....k.",
    ".k....k.",
    "kkkkkkkk",
    "kggggggk",
    "kgggkggk",
    "kgggkggk",
    "kggggggk",
    "kkkkkkkk",
  ],
  star: [
    "....k....",
    "...kgk...",
    "kkkkgkkkk",
    "kgggggggk",
    ".kgggggk.",
    "..kgggk..",
    ".kggkggk.",
    ".kgk.kgk.",
    ".kk...kk.",
  ],
  // The Amtsschimmel: the bureaucracy horse. Friendly, slightly tired.
  horse: [
    ".......kk...",
    "......kwwk..",
    ".....kwwwwk.",
    "....kwwkwwwk",
    "....kwwwwwwk",
    "...kwwwk.kk.",
    "kkkwwwwk....",
    "kwwwwwwk....",
    "kwwwwwwk....",
    ".kwwwwk.....",
    ".kk..kk.....",
    ".kk..kk.....",
  ],
  heart: [
    ".kk.kk.",
    "krrkrrk",
    "krrrrrk",
    ".krrrk.",
    "..krk..",
    "...k...",
  ],
  scroll: [
    ".kkkkkkk.",
    "kccccccck",
    "kckkkkkck",
    "kccccccck",
    "kckkkkcck",
    "kccccccck",
    "kckkkcrck",
    "kccccrrrk",
    ".kkkkkkk.",
  ],
  sword: [
    ".......kk",
    "......kwk",
    ".....kwk.",
    "....kwk..",
    "k..kwk...",
    ".kkwk....",
    "..kk.....",
    ".kgk.....",
    "kk.......",
  ],
};

export function Sprite({ name, size, className, title }: { name: string; size?: number; className?: string; title?: string }) {
  const rows = SPRITES[name];
  if (!rows) return null;
  return <PixelArt rows={rows} size={size} className={className} title={title} />;
}
