import { newsletter } from "@/resources";
import styles from "./Writing.module.scss";

/**
 * Substack's own no-JavaScript signup endpoint. A plain form post: no iframe,
 * no embed script, nothing shipped to the browser. Substack opens in a new tab
 * to confirm. The CSP allows this origin in form-action (src/middleware.ts).
 */
export function SubscribeForm({ id, compact = false }: { id: string; compact?: boolean }) {
  return (
    <form
      action={`${newsletter.url}/api/v1/free?nojs=true`}
      method="post"
      target="_blank"
      className={compact ? `${styles.subscribe} ${styles.subscribeCompact}` : styles.subscribe}
      aria-labelledby={`${id}-label`}
    >
      <p id={`${id}-label`} className={styles.subscribeLabel}>
        <strong>{newsletter.name}</strong>
        {!compact && <span> · {newsletter.pitch}</span>}
      </p>
      <div className={styles.subscribeRow}>
        <label htmlFor={`${id}-email`} className={styles.visuallyHidden}>
          Email address
        </label>
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className={styles.input}
        />
        <input type="hidden" name="source" value="embed" />
        <button type="submit" className={styles.button}>
          Subscribe
        </button>
      </div>
    </form>
  );
}
