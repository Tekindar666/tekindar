import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { MayhemCard } from "../../app/mayhem-card";
import Home from "../../app/page";
import Mayhem from "../../app/mayhem/page";
import { Nav } from "../../app/nav";
import { iconResolver } from "../ddragon/icons";
import { mayhemResponseSchema } from "./contract";
import { augmentData, buildData, iconSet } from "./fixtures/data";
import { topAugments, withIcons } from "./recommend";

vi.mock("next/navigation", () => ({
  usePathname: () => "/mayhem",
  useRouter: () => ({ refresh: vi.fn() }),
}));

function response(withData = { build: true, augments: true }) {
  const build = withIcons(buildData(), iconResolver(iconSet));
  build.core[1][0].name = "<img src=x onerror=alert(1)> **not markdown**";
  const augments = topAugments(augmentData(266));
  augments.groups.silver[0] = {
    ...augments.groups.silver[0],
    name: "<script>alert(1)</script> [link](javascript:x)",
  };
  return mayhemResponseSchema.parse({
    type: "mayhem_recommendation",
    mode: "mayhem",
    status: "ok",
    champion: { id: 266, english_name: "Aatrox", display_name: "Aatrox" },
    portrait: iconResolver(iconSet).champion(266),
    build: withData.build ? build : null,
    augments: withData.augments ? augments : null,
    message: "Aatrox — ARAM Mayhem build & augments",
    limitations: ["Listed recommendations, not guaranteed optimal; depends on augments."],
  });
}

it("renders the build first, then top-10 augments in collapsed groups, as escaped text", () => {
  const html = renderToStaticMarkup(
    createElement(MayhemCard, { response: response(), locale: "en" }),
  );
  expect(html.indexOf("Core build options")).toBeLessThan(html.indexOf("ARAM Mayhem augments"));
  expect(html).toContain("Hubris");
  expect(html).toContain("Serylda&#x27;s Grudge");
  expect(html).toContain("&lt;img");
  expect(html).toContain("&lt;script&gt;");
  expect(html).not.toContain("<script");
  expect(html).not.toContain('href="javascript:');
  expect(html).not.toMatch(/build for top|win rate|games/i);
  expect(html).toContain('href="https://op.gg/lol/modes/aram-mayhem/aatrox/build"');
  expect(html).toContain('href="https://op.gg/lol/modes/aram-mayhem/aatrox/augments"');
  expect(html.match(/<time/g)).toHaveLength(2);
  expect(html.match(/<details/g)).toHaveLength(3);
  expect(html).not.toMatch(/<details[^>]*open/);
  expect(html).toContain("<summary>Silver · top 10 of 49</summary>");
  expect(html).toContain("<summary>Gold · top 10 of 79</summary>");
  expect(html).toContain("<summary>Prismatic · top 10 of 58</summary>");
  expect(html.match(/— <span>Tier/g)).toHaveLength(30);
  expect(html).toContain("not guaranteed optimal");
  const images = html.match(/<img[^>]*>/g) ?? [];
  expect(images.length).toBeGreaterThan(3);
  for (const image of images) expect(image).toContain("ddragon.leagueoflegends.com");
  expect(html).not.toContain("126697.png");
  const zh = renderToStaticMarkup(
    createElement(MayhemCard, { response: response(), locale: "zh-CN" }),
  );
  for (const label of ["核心出装方案", "白银 · 前 10 / 共 49", "棱彩 · 前 10 / 共 58", "获取时间"])
    expect(zh).toContain(label);
});

it("renders whichever part is available", () => {
  const onlyBuild = renderToStaticMarkup(
    createElement(MayhemCard, {
      response: response({ build: true, augments: false }),
      locale: "en",
    }),
  );
  expect(onlyBuild).toContain("Core build options");
  expect(onlyBuild).not.toContain("<details");
  const onlyAugments = renderToStaticMarkup(
    createElement(MayhemCard, {
      response: response({ build: false, augments: true }),
      locale: "en",
    }),
  );
  expect(onlyAugments).not.toContain("Core build options");
  expect(onlyAugments.match(/<details/g)).toHaveLength(3);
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
