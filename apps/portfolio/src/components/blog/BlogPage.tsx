import Link from "next/link";
import { getBlog } from "../../lib/blog";
import styles from "./BlogPage.module.css";

export function BlogPage() {
  const { posts } = getBlog();
  return (
    <section className={styles.page} aria-label="Blog posts">
      {posts.length === 0 && <p>No posts yet.</p>}
      <ul className={styles.list}>
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`}>
              {post.title}
            </Link>
            <time dateTime={post.date}>{post.date}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}
