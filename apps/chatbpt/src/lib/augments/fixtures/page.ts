import rows from "./ezreal.json";
import { augmentSourceUrl } from "../source";
import type { Locale } from "../../i18n/locales";

export { rows };
export function page({
  data = rows,
  slug = "ezreal",
  locale = "en",
  split = 0,
  componentId = "7abc",
}: { data?: unknown; slug?: string; locale?: Locale; split?: number; componentId?: string } = {}) {
  const url = augmentSourceUrl(slug, locale);
  const payload = `1:I[1234,[],""]\n0:${JSON.stringify({ c: new URL(url).pathname.split("/") })}\n${componentId}:${JSON.stringify(["$", "$Labc", null, { data }])}\n`;
  const chunks = split ? [payload.slice(0, split), payload.slice(split)] : [payload];
  return `<html lang="${locale === "en" ? "en" : "zh-cn"}"><head><link rel="canonical" href="${url}"/></head><body>${chunks
    .map(
      (chunk) =>
        `<script>self.__next_f.push([1,${JSON.stringify(chunk).replaceAll("<", "\\u003c")}])</script>`,
    )
    .join("")}</body></html>`;
}
