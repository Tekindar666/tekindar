import { getBlog } from "../../../lib/blog";

export { default } from "../../../components/blog/PostPage";

export function generateStaticParams() {
  return getBlog().posts.map(({ slug }) => ({ slug }));
}
