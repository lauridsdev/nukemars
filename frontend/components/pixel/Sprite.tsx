import type { CSSProperties } from "react";

export type Palette = Record<string, string>;

export type Run = { x: number; y: number; w: number; fill: string };

/** Turns rows of characters into horizontal runs of one colour. "." is transparent. */
export function toRuns(rows: readonly string[], palette: Palette): Run[] {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const fill = palette[row[x]];
      if (!fill) {
        x += 1;
        continue;
      }
      let w = 1;
      while (row[x + w] === row[x]) {
        w += 1;
      }
      runs.push({ x, y, w, fill });
      x += w;
    }
  });
  return runs;
}

export function Sprite({
  rows,
  palette,
  className,
  style,
  scale = 1,
}: {
  rows: readonly string[];
  palette: Palette;
  className?: string;
  style?: CSSProperties;
  /** Whole-number scale keeps every pixel the same size. */
  scale?: number;
}) {
  const width = Math.max(...rows.map((row) => row.length));
  const height = rows.length;
  return (
    <svg
      className={className ? `sprite ${className}` : "sprite"}
      style={style}
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {toRuns(rows, palette).map((run, index) => (
        <rect key={index} x={run.x} y={run.y} width={run.w} height={1} fill={run.fill} />
      ))}
    </svg>
  );
}
