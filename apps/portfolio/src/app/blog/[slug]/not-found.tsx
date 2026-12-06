import Link from "next/link";
import styles from "../../../components/blog/BlogPage.module.css";

export default function PostNotFound() {
  return (
    <section className={styles.page}>
      <h1>Post not found</h1>
      <Link href="/blog">Back to blog</Link>
    </section>
  );
}
