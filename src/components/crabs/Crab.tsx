/**
 * Pixel-art crabs, drawn as SVG on the server. No client JavaScript: the walk,
 * the blink and the bob are CSS animations on transform and opacity only, and
 * the global reduced-motion rule stops them.
 *
 * Each sprite is a grid of characters; every character maps to a colour class.
 * Runs of the same character on a row become one <rect>, so a crab is a few
 * dozen elements, not hundreds.
 */
import styles from "./Crab.module.scss";

type Layer = { rows: readonly string[]; x?: number; y?: number };

const COLOURS: Record<string, string | undefined> = {
  b: styles.body,
  d: styles.shade,
  k: styles.ink,
  p: styles.paper,
  y: styles.gold,
  g: styles.metal,
  h: styles.hat,
};

// 16 x 11. Claws up and open, eyes on stalks. Legs live in their own layers.
const BODY = [
  "b..b........b..b",
  "b..b........b..b",
  ".bb..........bb.",
  "..b...k..k...b..",
  "..b...d..d...b..",
  "..bbbbbbbbbbbb..",
  ".bbbbbbbbbbbbbb.",
  ".bbbbbbbbbbbbbb.",
  "..bbbbbbbbbbbb..",
] as const;

const EYES = ["......k..k......"] as const;

const LEGS_A = ["..d.d......d.d..", ".d...d....d...d."] as const;
const LEGS_B = ["...d.d....d.d...", "..d...d..d...d.."] as const;

// Things a crab can carry above its head, 6 wide.
const ITEMS = {
  // An explorer's hat for the crab on the quest.
  hat: ["..hh..", ".hkkh.", "hhhhhh"],
  trophy: ["yyyyyy", "yyyyyy", ".yyyy.", "..yy..", ".yyyy."],
  scroll: ["kppppk", ".pkkp.", ".pppp.", "kppppk"],
  wrench: ["g..g..", "gggg..", ".gg...", "..gg..", "...gg."],
  laptop: [".kkkk.", ".kppk.", ".kkkk.", "gggggg"],
} as const;

export type CrabItem = keyof typeof ITEMS;

// A bindle on a stick: the big crab is off on a side quest.
const BINDLE: Layer[] = [
  { rows: ["...k", "..k.", ".k..", "k..."], x: 13, y: 2 },
  { rows: [".kkk.", "kpdpk", "kpppk", ".kkk."], x: 15, y: 0 },
];

function Pixels({ rows, x = 0, y = 0 }: Layer) {
  const rects: React.ReactNode[] = [];
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const ch = row[c] as string;
      let end = c + 1;
      while (end < row.length && row[end] === ch) end++;
      const colour = COLOURS[ch];
      if (colour) {
        rects.push(
          <rect key={`${r}-${c}`} x={x + c} y={y + r} width={end - c} height={1} className={colour} />,
        );
      }
      c = end;
    }
  });
  return <>{rects}</>;
}

type CrabProps = {
  /** "hero" is the big crab on the quest; "small" crabs help on each page. */
  size?: "small" | "hero";
  item?: CrabItem;
  /** Rendered width in px. Height follows the sprite. */
  width?: number;
  /** Scuttle sideways while idle. */
  walk?: boolean;
  /** Seconds to offset the animations by, so neighbours don't move in lockstep. */
  delay?: number;
  className?: string;
};

export function Crab({ size = "small", item, width, walk = false, delay = 0, className }: CrabProps) {
  const hero = size === "hero";
  // Rows above the body: the hero's bindle, or the item a small crab holds up.
  const top = hero ? 4 : item ? ITEMS[item].length + 1 : 0;
  const w = hero ? 20 : 16;
  const h = top + BODY.length + LEGS_A.length;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={width ?? w * (hero ? 8 : 3)}
      className={[styles.crab, walk && styles.walk, className].filter(Boolean).join(" ")}
      style={delay ? ({ "--delay": `${-delay}s` } as React.CSSProperties) : undefined}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.bob}>
        {hero && BINDLE.map((layer) => <Pixels key={layer.x} {...layer} />)}
        <Pixels rows={BODY} y={top} />
        {/* The hat sits on the eye stalks, so it's drawn over the body. */}
        {hero && <Pixels rows={ITEMS.hat} x={5} y={top} />}
        {!hero && item && <Pixels rows={ITEMS[item]} x={5} y={0} />}
        <g className={styles.blink}>
          <Pixels rows={EYES} y={top + 3} />
        </g>
      </g>
      <g className={styles.legsA}>
        <Pixels rows={LEGS_A} y={top + BODY.length} />
      </g>
      <g className={styles.legsB}>
        <Pixels rows={LEGS_B} y={top + BODY.length} />
      </g>
    </svg>
  );
}

/** The helper crab on each page, and what it carries there. */
export const PAGE_ITEMS: Record<string, CrabItem> = {
  "/about": "laptop",
  "/projects": "wrench",
  "/competitions": "trophy",
  "/writing": "scroll",
};
