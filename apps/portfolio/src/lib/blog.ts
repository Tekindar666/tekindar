import "server-only";
import { join } from "node:path";
import { readBlog } from "./blog-files";

export function getBlog() {
  return readBlog(join(process.cwd(), "src/blog"));
}
