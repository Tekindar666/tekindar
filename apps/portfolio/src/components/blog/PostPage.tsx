import { notFound } from "next/navigation";
import { BlogPostPage } from "./BlogPostPage";
import { getBlog } from "../../lib/blog";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { findPost, loadPostContent } = getBlog();
  const post = findPost(slug);
  if (!post) notFound();
  const content = loadPostContent(post.slug);
  return <BlogPostPage post={post} content={content} />;
}
