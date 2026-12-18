import { beforeEach, expect, it, vi } from "vitest";
import { augmentData, buildData, catalog, iconSet } from "../../../lib/mayhem/fixtures/data";

vi.mock("@/lib/champions/load", async () => ({
  getCatalog: () => catalog,
  getAliasSkill: () => "unused",
}));
vi.mock("@/lib/mayhem/api", () => ({ getMayhemBuild: vi.fn() }));
vi.mock("@/lib/augments/api", () => ({ getAugments: vi.fn() }));
vi.mock("@/lib/ddragon/api", () => ({ getIconSet: vi.fn() }));
vi.mock("@/lib/intent/llm", () => ({ parseIntentWithLlm: vi.fn() }));
vi.mock("@/lib/opgg/api", () => ({
  getBuild: vi.fn(),
  getDifficulties: vi.fn(),
  getLaneMatchups: vi.fn(),
  getLaneMeta: vi.fn(),
  getMainPositions: vi.fn(),
  getMatchups: vi.fn(),
  getRankedPool: vi.fn(),
}));

import { POST } from "./route";
import { getMayhemBuild } from "@/lib/mayhem/api";
import { getAugments } from "@/lib/augments/api";
import { getIconSet } from "@/lib/ddragon/api";
import { parseIntentWithLlm } from "@/lib/intent/llm";
import * as ranked from "@/lib/opgg/api";

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getMayhemBuild).mockResolvedValue(buildData());
  vi.mocked(getAugments).mockResolvedValue(augmentData(266));
  vi.mocked(getIconSet).mockResolvedValue(iconSet);
});
const request = (body: unknown) =>
  new Request("http://localhost/api/agent", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const messages = [{ role: "user", content: "whats best build for aatrox in aram mayhem" }];
it.each(["ranked", "mayhem", undefined])("validates and enforces API mode: %s", async (mode) => {
  const response = await POST(request({ mode, messages, locale: "en" }));
  expect(response.status).toBe(200);
  const data = await response.json();
  expect(data).toMatchObject(
    mode === "mayhem"
      ? { type: "mayhem_recommendation", mode: "mayhem", champion: { id: 266 }, status: "ok" }
      : { type: "mode_clarification", mode: "ranked", href: "/mayhem" },
  );
  for (const dep of [getMayhemBuild, getAugments, getIconSet])
    expect(dep).toHaveBeenCalledTimes(mode === "mayhem" ? 1 : 0);
  if (mode === "mayhem") expect(data.build).not.toBeNull();
  if (mode === "mayhem") expect(data.augments).not.toBeNull();
  for (const dep of [...Object.values(ranked), parseIntentWithLlm])
    expect(dep).not.toHaveBeenCalled();
});
it("rejects unsupported modes before any data work", async () => {
  expect((await POST(request({ mode: "aram", messages }))).status).toBe(400);
  expect(getMayhemBuild).not.toHaveBeenCalled();
});
it("retains ordinary deterministic ranked lane clarification", async () => {
  const response = await POST(
    request({
      mode: "ranked",
      messages: [{ role: "user", content: "counter Aatrox" }],
      locale: "en",
    }),
  );
  expect(await response.json()).toMatchObject({
    type: "counter_recommendations",
    status: "needs_clarification",
    opponent: { id: 266 },
  });
  expect(getMayhemBuild).not.toHaveBeenCalled();
  expect(parseIntentWithLlm).not.toHaveBeenCalled();
});
it("does not let an LLM switch the ranked page to Mayhem", async () => {
  vi.mocked(parseIntentWithLlm).mockResolvedValue({
    mode: "augments",
    championId: 266,
    position: null,
    opponentId: null,
  });
  const response = await POST(
    request({ mode: "ranked", messages: [{ role: "user", content: "help please" }], locale: "en" }),
  );
  expect(await response.json()).toMatchObject({
    type: "mode_clarification",
    mode: "ranked",
    href: "/mayhem",
  });
  expect(parseIntentWithLlm).toHaveBeenCalledOnce();
  for (const dep of [...Object.values(ranked), getAugments, getMayhemBuild])
    expect(dep).not.toHaveBeenCalled();
});
