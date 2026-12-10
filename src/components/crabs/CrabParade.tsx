import { Crab, type CrabItem } from "./Crab";
import styles from "./CrabParade.module.scss";

// Little crabs crossing the top of the footer, each carrying something.
// Pure CSS: each lane is full width and slides its crab from edge to edge.
const PARADE: { item?: CrabItem; delay: number }[] = [
  { item: "scroll", delay: 0 },
  { delay: 7 },
  { item: "trophy", delay: 13 },
  { item: "wrench", delay: 21 },
];

export function CrabParade() {
  return (
    <div className={styles.parade} aria-hidden="true">
      {PARADE.map(({ item, delay }) => (
        <div
          key={delay}
          className={styles.lane}
          style={{ "--lane-delay": `${-delay}s` } as React.CSSProperties}
        >
          <Crab item={item} width={32} walk delay={delay / 10} />
        </div>
      ))}
    </div>
  );
}
