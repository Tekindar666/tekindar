import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { MayhemBuildCard } from "../../app/mayhem-build-card";
import Home from "../../app/page";
import Mayhem from "../../app/mayhem/page";
import { Nav } from "../../app/nav";
import { mayhemBuildResponseSchema } from "./contract";
import { buildData } from "./fixtures/data";

vi.mock("next/navigation", () => ({
  usePathname: () => "/mayhem",
  useRouter: () => ({ refresh: vi.fn() }),
}));
it("renders complete Mayhem options as escaped text, never a ranked title, stats or runes", () => {
  const data = buildData();
  data.core[1][0].name = "<img src=x onerror=alert(1)> **not markdown**";
  const response = mayhemBuildResponseSchema.parse({
    type: "mayhem_build",
    mode: "mayhem",
    status: "ok",
    champion: { id: 266, english_name: "Aatrox", display_name: "Aatrox" },
    build: data,
    message: "Aatrox — ARAM Mayhem build options",
    limitations: ["Listed recommendations, not guaranteed optimal; depends on augments."],
  });
  const rendered = renderToStaticMarkup(createElement(MayhemBuildCard, { response, locale: "en" }));
  expect(rendered).toContain("ARAM Mayhem");
  expect(rendered).toContain("Hubris");
  expect(rendered).toContain("Serylda&#x27;s Grudge");
  expect(rendered).toContain("&lt;img");
  expect(rendered).not.toContain("<img");
  expect(rendered).not.toMatch(/build for top|win rate|runes|games|lane/i);
  expect(rendered).toContain('href="https://op.gg/lol/modes/aram-mayhem/aatrox/build"');
  expect(rendered).toContain("<time");
  expect(rendered).toContain("not guaranteed optimal");
  const zh = renderToStaticMarkup(createElement(MayhemBuildCard, { response, locale: "zh-CN" }));
  expect(zh).toContain("核心出装方案");
});
it("uses shared UI with separate keyed page scopes and clear navigation", () => {
  const ranked = Home();
  const mayhem = Mayhem();
  expect(ranked.type).toBe(mayhem.type);
  expect(ranked.props.mode).toBe("ranked");
  expect(mayhem.props.mode).toBe("mayhem");
  expect(ranked.key).not.toBe(mayhem.key);
  expect(renderToStaticMarkup(ranked)).toContain("<h1>Ranked</h1>");
  expect(renderToStaticMarkup(mayhem)).toContain("<h1>ARAM Mayhem</h1>");
  const nav = renderToStaticMarkup(createElement(Nav));
  expect(nav).toContain('href="/mayhem"');
  expect(nav).toContain('href="/"');
  expect(nav).toContain('aria-current="page"');
});
