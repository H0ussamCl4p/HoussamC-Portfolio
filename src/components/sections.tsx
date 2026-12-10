/**
 * Building blocks shared by every page: metadata, JSON-LD, the page header,
 * section headings and the "a · b · c" list.
 */
import { Meta, Schema } from "@once-ui-system/core";
import styles from "@/app/sections.module.scss";
import { Crab, PAGE_ITEMS } from "@/components/crabs";
import { ScrambleText } from "@/components/motion/ScrambleText";
import { baseURL, person } from "@/resources";
import type { BasePageConfig } from "@/types";

/** OG image for a page. The route only renders titles it knows (see api/og/generate). */
export const ogImage = (title: string) => `/api/og/generate?title=${encodeURIComponent(title)}`;

export function pageMetadata(page: BasePageConfig) {
  return Meta.generate({
    title: page.title,
    description: page.description,
    baseURL,
    image: ogImage(page.title),
    path: page.path,
  });
}

export function PageSchema({ page }: { page: BasePageConfig }) {
  return (
    <Schema
      as="webPage"
      baseURL={baseURL}
      title={page.title}
      description={page.description}
      path={page.path}
      image={ogImage(page.title)}
      author={{ name: person.name, url: baseURL, image: `${baseURL}${person.avatar}` }}
    />
  );
}

/** Top of every inner page: "~/path" label, h1, a one-line description, and the page's crab. */
export function PageHeader({
  page,
  heading = page.label,
  children,
}: {
  page: BasePageConfig;
  heading?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.pageHeaderTop}>
        <p className={styles.label}>[ ~{page.path} ]</p>
        {PAGE_ITEMS[page.path] && (
          <Crab item={PAGE_ITEMS[page.path]} width={64} className={styles.pageCrab} />
        )}
      </div>
      <h1 className={styles.pageTitle}>
        {heading}
        <span className={styles.accentDot}>.</span>
      </h1>
      <p className={styles.lead}>{page.description}</p>
      {children}
    </header>
  );
}

export function SectionHeader({ title, id }: { title: string; id: string }) {
  return (
    <h2 id={`${id}-title`} className={styles.sectionTitle}>
      <ScrambleText text={title} />
    </h2>
  );
}

export function DotList({ items, label }: { items: string[]; label?: string }) {
  return (
    <ul className={styles.dotList} aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

// Set at build time in next.config.mjs, so CV links only show once the PDF is in public/cv/.
export const cvAvailable = process.env.CV_AVAILABLE === "1";
