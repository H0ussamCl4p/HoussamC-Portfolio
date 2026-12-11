/**
 * Latest posts from the Substack RSS feed, for /writing and the home page.
 *
 * Server only. The parsed list (a few hundred bytes per post) is cached for
 * an hour, not the raw feed (~80 KB, mostly full post HTML), so a page view
 * costs a cache read and no parsing. When a background refresh fails, Next
 * keeps serving the last good list.
 *
 * No XML library: the feed is Substack-generated and we read five fields, so
 * a few precompiled regexes are smaller and faster than a full parser.
 */
import "server-only";

import { unstable_cache } from "next/cache";
import { newsletter } from "@/resources";

export interface Post {
  title: string;
  description: string;
  url: string;
  /** ISO 8601 */
  date: string;
  readingMinutes: number;
  /** Original image URL on Substack's S3 bucket, resized via cdnImage() */
  image?: string;
}

export type PostsResult = { status: "ok"; posts: Post[] } | { status: "error" };

const FEED_TIMEOUT_MS = 5_000;
const MAX_FEED_BYTES = 2_000_000;
const MAX_POSTS = 50;
const WORDS_PER_MINUTE = 230;

const ITEM = /<item>([\s\S]*?)<\/item>/g;
const TITLE = /<title>([\s\S]*?)<\/title>/;
const DESCRIPTION = /<description>([\s\S]*?)<\/description>/;
const LINK = /<link>([\s\S]*?)<\/link>/;
const PUB_DATE = /<pubDate>([\s\S]*?)<\/pubDate>/;
const ENCLOSURE = /<enclosure\s[^>]*?url="([^"]+)"/;
const CONTENT = /<content:encoded>([\s\S]*?)<\/content:encoded>/;
const CDATA = /^<!\[CDATA\[([\s\S]*)\]\]>$/;
const ENTITY = /&(?:#(\d+)|#x([0-9a-f]+)|(amp|lt|gt|quot|apos));/gi;
const TAG = /<[^>]*>/g;
const WORD = /\S+/g;

// Post URLs are rebuilt from the slug, and images are only taken from
// Substack's own bucket, so the feed can't inject arbitrary links or hosts.
const SLUG = /^[a-z0-9-]{1,200}$/;
const S3_IMAGE =
  /^https:\/\/substack-post-media\.s3\.amazonaws\.com\/public\/images\/[\w.-]{1,200}$/;
const S3_PREFIX = "https://substack-post-media.s3.amazonaws.com/";
const S3_PREFIX_ENCODED = encodeURIComponent(S3_PREFIX);

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeEntities(text: string): string {
  return text.replace(ENTITY, (match, dec, hex, name) => {
    if (name) return NAMED[name.toLowerCase()];
    const code = dec ? Number.parseInt(dec, 10) : Number.parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}

/** Text of a field: CDATA is taken as-is, anything else is entity-decoded. */
function field(item: string, pattern: RegExp): string {
  const raw = pattern.exec(item)?.[1].trim() ?? "";
  const cdata = CDATA.exec(raw);
  return (cdata ? cdata[1] : decodeEntities(raw)).trim();
}

function postUrl(link: string): string | undefined {
  const prefix = `${newsletter.url}/p/`;
  if (!link.startsWith(prefix)) return undefined;
  const slug = link.slice(prefix.length).split(/[?#]/, 1)[0];
  return SLUG.test(slug) ? prefix + slug : undefined;
}

/** Enclosures are either the S3 URL or a substackcdn fetch URL wrapping it. */
function originalImage(url: string): string | undefined {
  let original = url;
  if (!url.startsWith(S3_PREFIX)) {
    const at = url.indexOf(S3_PREFIX_ENCODED);
    if (at === -1) return undefined;
    try {
      original = decodeURIComponent(url.slice(at));
    } catch {
      return undefined;
    }
  }
  return S3_IMAGE.test(original) ? original : undefined;
}

function readingMinutes(html: string): number {
  const text = html.replace(TAG, " ");
  let words = 0;
  WORD.lastIndex = 0;
  while (WORD.exec(text)) words++;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function parseFeed(xml: string): Post[] {
  const posts: Post[] = [];
  ITEM.lastIndex = 0;
  for (let match = ITEM.exec(xml); match && posts.length < MAX_POSTS; match = ITEM.exec(xml)) {
    const item = match[1];
    const url = postUrl(field(item, LINK));
    const title = field(item, TITLE);
    const time = Date.parse(field(item, PUB_DATE));
    if (!url || !title || Number.isNaN(time)) continue;

    const enclosure = ENCLOSURE.exec(item)?.[1];
    const content = CONTENT.exec(item)?.[1] ?? "";
    posts.push({
      title: title.slice(0, 200),
      description: field(item, DESCRIPTION).slice(0, 300),
      url,
      date: new Date(time).toISOString(),
      readingMinutes: readingMinutes(content),
      image: enclosure ? originalImage(decodeEntities(enclosure)) : undefined,
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

async function fetchPosts(): Promise<Post[]> {
  try {
    return await fetchFeed();
  } catch (error) {
    // unstable_cache keeps the last good list when a background refresh
    // throws, and swallows the error; log it so a stuck feed shows up.
    console.error(
      "Substack feed refresh failed:",
      error instanceof Error ? error.message : error,
    );
    throw error;
  }
}

async function fetchFeed(): Promise<Post[]> {
  const response = await fetch(`${newsletter.url}/feed`, {
    // Substack sits behind Cloudflare, which tends to refuse the default
    // Node/undici client from cloud IPs; a browser-like agent gets through.
    headers: {
      accept: "application/rss+xml, application/xml;q=0.9, */*;q=0.8",
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`feed responded ${response.status}`);
  const length = Number(response.headers.get("content-length"));
  if (length > MAX_FEED_BYTES) throw new Error(`feed too large (${length} bytes)`);

  const xml = await response.text();
  if (xml.length > MAX_FEED_BYTES) throw new Error("feed too large");
  return parseFeed(xml);
}

const cachedPosts = unstable_cache(fetchPosts, ["substack-posts"], {
  revalidate: 3600,
  tags: ["substack"],
});

export async function getPosts(): Promise<PostsResult> {
  try {
    return { status: "ok", posts: await cachedPosts() };
  } catch (error) {
    // Detail stays in the server log; pages show a generic message.
    console.error(
      "Failed to load the Substack feed:",
      error instanceof Error ? error.message : error,
    );
    return { status: "error" };
  }
}

/** Resized, format-negotiated (AVIF/WebP) copy from Substack's image CDN. */
export function cdnImage(original: string, width: number): string {
  return `https://substackcdn.com/image/fetch/w_${width},c_limit,f_auto,q_auto:good,fl_progressive:steep/${encodeURIComponent(original)}`;
}
