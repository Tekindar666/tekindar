"use client";

import Link from "next/link";
import styles from "../../../components/blog/BlogPage.module.css";

export default function PostError() {
  return (
    <section className={styles.page}>
      <h1>Unable to load post</h1>
      <p>Please refresh to try again.</p>
      <Link href="/blog">Back to blog</Link>
    </section>
  );
}
