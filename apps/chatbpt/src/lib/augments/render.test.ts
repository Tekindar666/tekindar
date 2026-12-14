import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { AugmentCard } from "../../app/augment-card";
import { MAX_ASSISTANT_MESSAGE_LENGTH, canSummarize } from "../agent/contract";
import { formatResponse } from "../chat/format-response";
import { augmentResponseSchema } from "./contract";
import { MAYHEM_CONTEXT } from "../mayhem/intent";

it("renders all entries beyond the conversation cap as escaped text, with semantic rarity labels and provenance", () => {
  const entries = Array.from({ length: 200 }, (_, index) => ({
    id: index + 1,
    tier: 0,
    popularity: 1,
    name: `Augment ${index} — <img src=x onerror=alert(1)> **not markdown** [link](javascript:x) ${"long name ".repeat(8)}`,
  }));
  const response = augmentResponseSchema.parse({
    type: "augment_rankings",
    mode: "mayhem",
    status: "ok",
    champion: { id: 81, english_name: "Ezreal", display_name: "Ezreal" },
    message: "Ezreal — ARAM Mayhem augment rankings",
    limitations: ["Not exhaustive."],
    ranking: {
      champion_id: 81,
      locale: "en",
      source_url: "https://op.gg/lol/modes/aram-mayhem/ezreal/augments",
      retrieved_at: "2026-12-13T00:00:00.000Z",
      groups: { silver: entries, gold: [], prismatic: [] },
      excluded: { incomplete: 3, unsupported: 1 },
    },
  });
  const html = renderToStaticMarkup(createElement(AugmentCard, { response, locale: "en" }));
  expect(html.length).toBeGreaterThan(MAX_ASSISTANT_MESSAGE_LENGTH);
  expect(html.match(/<li>/g)).toHaveLength(200);
  expect(html).toContain("Augment 199");
  expect(html).toContain("&lt;img");
  expect(html).not.toContain("<img");
  expect(html).not.toContain("<strong>");
  expect(html).not.toContain('href="javascript:');
  expect(html).toContain("<summary>Silver (200)</summary>");
  expect(html).toContain("<summary>Gold (0)</summary>");
  expect(html).toContain("<summary>Prismatic (0)</summary>");
  expect(html).toContain("Tier OP");
  expect(html).toContain("<time");
  expect(html).toContain('href="https://op.gg/lol/modes/aram-mayhem/ezreal/augments"');
  expect(formatResponse(response, "en")).toBe(
    MAYHEM_CONTEXT +
      JSON.stringify({ championId: 81, topic: "augments" }) +
      "\n" +
      response.message,
  );
  expect(canSummarize(response)).toBe(false);
  const zh = renderToStaticMarkup(createElement(AugmentCard, { response, locale: "zh-CN" }));
  for (const label of ["白银", "黄金", "棱彩", "获取时间", "暂无可验证"])
    expect(zh).toContain(label);
});
