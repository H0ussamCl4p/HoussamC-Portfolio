import { cdnImage, type Post } from "@/lib/substack";
import styles from "./Writing.module.scss";

// Built once per server instance, not per render.
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Server-rendered list of posts. Each card has one link (the title), stretched
 * over the card, so screen readers hear one link per post, not three.
 */
export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ol className={styles.list}>
      {posts.map((post, i) => (
        <li key={post.url} className={styles.card}>
          {post.image && (
            <div className={styles.cover}>
              {/* Plain <img>: Substack's CDN already resizes and serves AVIF/WebP,
                  so routing it through /_next/image would only add a hop. */}
              <img
                src={cdnImage(post.image, 640)}
                srcSet={`${cdnImage(post.image, 400)} 400w, ${cdnImage(post.image, 640)} 640w, ${cdnImage(post.image, 960)} 960w`}
                sizes="(max-width: 719px) calc(100vw - 32px), 280px"
                alt=""
                width={640}
                height={336}
                // The first cover is likely above the fold on /writing.
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
              />
            </div>
          )}
          <div className={styles.text}>
            <span className={styles.index} aria-hidden="true">
              {String(i).padStart(2, "0")}
            </span>
            <p className={styles.meta}>
              <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
              <span aria-hidden="true"> · </span>
              {post.readingMinutes} min read
            </p>
            <h2 className={styles.title}>
              <a
                href={`${post.url}?utm_source=portfolio`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                {post.title}
              </a>
            </h2>
            {post.description && <p className={styles.description}>{post.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
