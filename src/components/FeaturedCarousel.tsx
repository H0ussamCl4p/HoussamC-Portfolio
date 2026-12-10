"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FeaturedPost } from "@/types";
import { Crab } from "./crabs/Crab";
import styles from "./FeaturedCarousel.module.scss";

type Tier = NonNullable<FeaturedPost["tier"]>;

const XP: Record<Tier, number> = { legendary: 500, epic: 300, rare: 150, common: 50 };
const STARS: Record<Tier, string> = { legendary: "★★★", epic: "★★☆", rare: "★☆☆", common: "☆☆☆" };

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Highlights as achievement cards: a snap-scrolling row you can swipe, scroll,
 * tab through, or drive with the arrow buttons, arrow keys and the level bar.
 * The only state is which card is in front.
 */
export const FeaturedCarousel = ({ posts }: { posts: FeaturedPost[] }) => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  // On wide screens several cards fit, so the row can end before the last card is in front.
  const [atEnd, setAtEnd] = useState(false);
  const last = posts.length - 1;
  const totalXp = posts.reduce((sum, post) => sum + XP[post.tier ?? "common"], 0);

  // Which card is in front, from the scroll position. One read per frame at most.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const first = track.firstElementChild as HTMLElement | null;
        if (!first) return;
        const step = first.offsetWidth + Number.parseFloat(getComputedStyle(track).columnGap || "0");
        setActive(Math.min(last, Math.round(track.scrollLeft / step)));
        setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
      });
    };
    onScroll();
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, [last]);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const card = track?.children[Math.max(0, Math.min(last, index))] as HTMLElement | undefined;
      if (!track || !card) return;
      track.scrollTo({
        // The row is positioned, so offsetLeft is measured from its start.
        left: card.offsetLeft,
        behavior: reducedMotion() ? "auto" : "smooth",
      });
    },
    [last],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") goTo(active + 1);
    else if (event.key === "ArrowLeft") goTo(active - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div className={styles.reel}>
      <div className={styles.hud}>
        <span>
          <span className={styles.hudKey}>achievements</span> {posts.length}
        </span>
        <span>
          <span className={styles.hudKey}>xp</span> {totalXp.toLocaleString("en-US")}
        </span>
      </div>

      <ul
        ref={trackRef}
        className={styles.row}
        aria-label="Highlights"
        onKeyDown={onKeyDown}
      >
        {posts.map((post, i) => {
          const tier = post.tier ?? "common";
          return (
            <li key={post.name} className={styles.card} data-tier={tier} data-active={i === active}>
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
                aria-label={`${post.name}, ${tier}: read the LinkedIn post`}
              >
                <div className={styles.topBar}>
                  <span>
                    achievement{post.kind ? ` · ${post.kind}` : ""}
                    {post.year ? ` · ${post.year}` : ""}
                  </span>
                  <span className={styles.stars} aria-hidden="true">
                    {STARS[tier]}
                  </span>
                </div>
                <div className={styles.imageWrap}>
                  {post.image ? (
                    <Image
                      src={post.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 80vw, 300px"
                      className={styles.image}
                    />
                  ) : (
                    <span className={styles.placeholder}>
                      <Crab item="trophy" width={72} />
                    </span>
                  )}
                  <span className={styles.tier}>{tier}</span>
                </div>
                <div className={styles.body}>
                  <h3 className={styles.name}>{post.name}</h3>
                  {post.description && <p className={styles.desc}>{post.description}</p>}
                  <span className={styles.footer}>
                    <span className={styles.xp}>+{XP[tier]} xp</span>
                    <span className={styles.more}>open post ↗</span>
                  </span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Previous highlight"
        >
          ◀
        </button>
        <ol className={styles.levels} aria-label="Jump to a highlight">
          {posts.map((post, i) => (
            <li key={post.name}>
              <button
                type="button"
                className={styles.level}
                data-on={i <= active}
                aria-current={i === active ? "true" : undefined}
                aria-label={`${i + 1}: ${post.name}`}
                onClick={() => goTo(i)}
              />
            </li>
          ))}
        </ol>
        <span className={styles.counter} aria-live="polite">
          {String(active + 1).padStart(2, "0")} / {String(posts.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => goTo(active + 1)}
          disabled={active === last || atEnd}
          aria-label="Next highlight"
        >
          ▶
        </button>
      </div>
    </div>
  );
};
