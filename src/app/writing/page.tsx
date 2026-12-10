import { notFound } from "next/navigation";
import { Suspense } from "react";
import styles from "@/app/sections.module.scss";
import { PageHeader, PageSchema, pageMetadata } from "@/components/sections";
import { PostList } from "@/components/writing/PostList";
import { SubscribeForm } from "@/components/writing/SubscribeForm";
import { getPosts } from "@/lib/substack";
import { baseURL, newsletter, routes, writing } from "@/resources";

export function generateMetadata() {
  return {
    ...pageMetadata(writing),
    // Lets feed readers find the RSS feed from this page.
    alternates: {
      canonical: `${baseURL}${writing.path}`,
      types: { "application/rss+xml": [{ url: `${newsletter.url}/feed`, title: newsletter.name }] },
    },
  };
}

async function Posts() {
  const result = await getPosts();

  if (result.status === "error" || result.posts.length === 0) {
    return (
      <p className={styles.body}>
        {result.status === "error" ? "The posts couldn't be loaded right now. " : "No posts yet. "}
        <a href={newsletter.url} target="_blank" rel="noopener noreferrer">
          Read {newsletter.name} on Substack ↗
        </a>
      </p>
    );
  }

  return <PostList posts={result.posts} />;
}

function PostsFallback() {
  return (
    <p className={styles.body} aria-busy="true">
      Loading posts…
    </p>
  );
}

export default function WritingPage() {
  if (!routes["/writing"]) notFound();

  return (
    <div className={styles.page}>
      <PageSchema page={writing} />
      <PageHeader page={writing} heading={newsletter.name}>
        <SubscribeForm id="writing-subscribe" />
      </PageHeader>

      <section className={styles.section} aria-label="Posts">
        <Suspense fallback={<PostsFallback />}>
          <Posts />
        </Suspense>
      </section>
    </div>
  );
}
