import { notFound } from "next/navigation";
import styles from "@/app/sections.module.scss";
import { MotionController } from "@/components/motion/MotionController";
import { PageHeader, PageSchema, pageMetadata } from "@/components/sections";
import { awards, routes } from "@/resources";

export function generateMetadata() {
  return pageMetadata(awards);
}

export default function CompetitionsPage() {
  if (!routes["/competitions"]) notFound();

  return (
    <div className={styles.page}>
      <MotionController />
      <PageSchema page={awards} />
      <PageHeader page={awards} heading="Competitions & awards" />

      <section className={styles.section} aria-label="Results">
        <ol className={styles.timeline}>
          {awards.items.map((item, i) => (
            <li
              key={item.title}
              className={styles.entry}
              data-reveal
              style={{ "--reveal-i": i % 3 } as React.CSSProperties}
            >
              <div className={styles.entryMeta}>
                <span>{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className={styles.entryBody}>
                <h2 className={styles.entryTitle}>{item.title}</h2>
                <p className={styles.body}>{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        {awards.footnote && <p className={styles.footnote}>{awards.footnote}</p>}
      </section>
    </div>
  );
}
