import Link from "next/link";
import type { BlogPost } from "../../lib/blog-catalog";
import Markdown from "react-markdown";
import styles from "./BlogPage.module.css";

export function BlogPostPage({ post, content }: { post: BlogPost; content: string }) {
  return (
    <article className={styles.page}>
      <header>
        <h1>{post.title}</h1>
        <time dateTime={post.date}>{post.date}</time>
      </header>
      <div className={styles.content}>
        <Markdown skipHtml>{content}</Markdown>
      </div>
      <Link className={styles.backLink} href="/blog">
        ← All posts
      </Link>
    </article>
  );
}
