import { Meta, Schema } from "@once-ui-system/core";
import Image from "next/image";
import Link from "next/link";
import styles from "@/app/sections.module.scss";
import { EmailButton } from "@/components/EmailButton";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { Crab, PAGE_ITEMS } from "@/components/crabs";
import { MotionController } from "@/components/motion/MotionController";
import { cvAvailable, DotList, SectionHeader } from "@/components/sections";
import {
  about,
  awards,
  baseURL,
  home,
  person,
  projects,
  routes,
  sameAs,
  social,
  writing,
} from "@/resources";

export async function generateMetadata() {
  return Meta.generate({
    title: home.title,
    description: home.description,
    baseURL,
    path: home.path,
    image: home.image,
  });
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.role,
  url: baseURL,
  image: `${baseURL}${person.avatar}`,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "ENSAM Casablanca",
    parentOrganization: {
      "@type": "CollegeOrUniversity",
      name: "Hassan II University of Casablanca",
    },
  },
  sameAs: Object.values(sameAs),
};

const linkedin = social.find((item) => item.name === "LinkedIn")?.link;
const github = social.find((item) => item.name === "GitHub")?.link;

// The intro page only introduces; each card leads to the page with the detail.
const explore = [about, projects, awards, writing].filter(
  (page) => routes[page.path as keyof typeof routes],
);

export default function Home() {
  const highlights = (home.featuredPosts?.posts ?? []).filter((post) => Boolean(post.link));

  return (
    <div className={styles.page}>
      <MotionController />
      <Schema
        as="webPage"
        baseURL={baseURL}
        path={home.path}
        title={home.title}
        description={home.description}
        image={home.image}
        author={{ name: person.name, url: baseURL, image: `${baseURL}${person.avatar}` }}
      />
      <script
        type="application/ld+json"
        // Static data from content files; "<" is escaped so it can't close the tag.
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD from content files
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* ---------- Hero ---------- */}
      <section id="hero" className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroText}>
          <div className={styles.byline}>
            <div className={styles.avatar}>
              <Image
                src={person.avatar}
                alt={`${person.name} pitching at the Falling Walls Lab Global Finale in Berlin`}
                fill
                priority
                // The 3:2 photo covers a square circle, so it renders 1.5x wider than the circle.
                sizes="108px"
                quality={90}
                className={styles.avatarImg}
              />
            </div>
            <div>
              <p className={styles.bylineName}>{person.name}</p>
              <p className={styles.bylineMeta}>
                <span className={styles.typed}>
                  <span
                    className={styles.typedText}
                    style={{ "--n": home.eyebrow?.length ?? 0 } as React.CSSProperties}
                  >
                    {home.eyebrow}
                  </span>
                  <span className={styles.caret} aria-hidden="true" />
                </span>
                <span>{home.coordinates}</span>
              </p>
            </div>
          </div>

          <h1 id="hero-title" className={styles.headline}>
            {home.headline}
            <span className={styles.accentDot}>.</span>
          </h1>
          <p className={styles.subtitle}>{home.subtitle}</p>

          {home.credentials && <DotList items={home.credentials} label="Credentials" />}

          <div className={styles.ctaRow}>
            <EmailButton label="Email me" className={styles.btnPrimary} />
            {linkedin && (
              <a href={linkedin} className={styles.btn} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            )}
            {github && (
              <a href={github} className={styles.btn} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            )}
            {cvAvailable && person.cv && (
              <a href={person.cv} className={styles.btn} download>
                Download CV
              </a>
            )}
          </div>
        </div>

        {home.quest && (
          <aside className={styles.quest} aria-labelledby="quest-title">
            <p className={styles.questTag}>
              <span>[ side quest ]</span>
              <span className={styles.questStatus}>in progress</span>
            </p>
            <h2 id="quest-title" className={styles.questTitle}>
              {home.quest.title}
            </h2>
            <div className={styles.questScene}>
              <div className={styles.questWalker}>
                <Crab size="hero" walk width={120} />
              </div>
            </div>
            <p className={styles.questReward}>
              <span className={styles.questKey}>reward</span> {home.quest.reward}
            </p>
            <p className={styles.questKey}>quests done</p>
            <ul className={styles.questLog}>
              {home.quest.done.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <EmailButton label="Accept quest →" className={styles.btnAccent} />
          </aside>
        )}
      </section>

      {/* ---------- Highlights ---------- */}
      {home.featuredPosts?.display && highlights.length > 0 && (
        <section
          id="highlights"
          className={`${styles.section} ${styles.band}`}
          aria-labelledby="highlights-title"
        >
          <SectionHeader title={home.featuredPosts.title} id="highlights" />
          <FeaturedCarousel posts={highlights} />
        </section>
      )}

      {/* ---------- Where to next ---------- */}
      {explore.length > 0 && (
        <section
          id="explore"
          className={styles.section}
          data-reveal
          aria-labelledby="explore-title"
        >
          <SectionHeader title="Explore" id="explore" />
          <ul className={styles.explore}>
            {explore.map((page, i) => (
              <li key={page.path}>
                <Link href={page.path} className={styles.exploreCard}>
                  <span className={styles.exploreTop}>
                    <span className={styles.ghost} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <Crab item={PAGE_ITEMS[page.path]} width={44} delay={i * 1.3} />
                  </span>
                  <span className={styles.label}>~{page.path}</span>
                  <span className={styles.exploreTitle}>
                    {page.label}
                    <span className={styles.exploreArrow} aria-hidden="true">
                      →
                    </span>
                  </span>
                  <span className={styles.body}>{page.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
