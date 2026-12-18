import assert from "node:assert/strict";
import { randomBytes, createHmac } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { existsSync } from "node:fs";

assert(existsSync(".next/BUILD_ID"), "Run pnpm build first, from apps/chatbpt.");
for (const file of [".env", ".env.local", ".env.production", ".env.production.local"])
  assert(
    !existsSync(file),
    `Use a clean worktree without ${file}; this smoke must not load real secrets.`,
  );
const reservation = createServer();
await new Promise((resolve) => reservation.listen(0, "127.0.0.1", resolve));
const port = reservation.address().port;
await new Promise((resolve) => reservation.close(resolve));
const password = randomBytes(32).toString("hex");
const expires = String(Date.now() + 60 * 60 * 1000);
const cookie = `auth=${expires}.${createHmac("sha256", password).update(expires).digest("base64url")}`;
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)],
  {
    env: { ...process.env, APP_PASSWORD: password, OPENAI_API_KEY: "", NODE_ENV: "production" },
    stdio: ["ignore", "inherit", "inherit"],
  },
);
const base = `http://127.0.0.1:${port}`;
const post = async (mode, texts, locale = "en") => {
  const response = await fetch(`${base}/api/agent`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      mode,
      locale,
      messages: texts.map((content) => ({ role: "user", content })),
    }),
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200);
  const data = await response.json();
  console.log(
    JSON.stringify({
      mode,
      prompt: texts.at(-1),
      type: data.type,
      status: data.status,
      champion: data.champion?.id,
      build: data.build?.source_url,
      augments: data.augments && data.augments.totals,
      message: data.type === "mode_clarification" ? data.message : undefined,
    }),
  );
  return data;
};
const answered = (data, id) => {
  assert.equal(data.type, "mayhem_recommendation");
  assert.equal(data.mode, "mayhem");
  assert.equal(data.status, "ok");
  assert.equal(data.champion.id, id);
  assert(data.build?.core.length > 0, "build missing");
  assert(data.augments, "augments missing");
  for (const group of Object.values(data.augments.groups)) assert(group.length <= 10);
  assert(!("position" in data));
  const icons = JSON.stringify(data).match(/https:\/\/[^"]+\.png/g) ?? [];
  assert(icons.length > 0, "no Data Dragon icons");
  for (const icon of icons) assert(icon.startsWith("https://ddragon.leagueoflegends.com/cdn/"));
};
try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(`Server exited: ${server.exitCode}`);
    try {
      ready = (await fetch(`${base}/login`)).ok;
    } catch {}
    if (ready) break;
    await delay(100);
  }
  assert(ready, "Production server did not start");
  assert.equal((await fetch(`${base}/api/agent`, { method: "POST" })).status, 401);
  for (const [path, title] of [
    ["/", "Ranked"],
    ["/mayhem", "ARAM Mayhem"],
  ]) {
    const page = await fetch(base + path, { headers: { cookie } });
    assert.equal(page.status, 200);
    const html = await page.text();
    assert(html.includes(`<h1>${title}</h1>`));
    assert(html.includes('href="/mayhem"'));
  }
  const exact = "whats best build for aatrox in aram mayhem";
  const mismatch = await post("ranked", [exact]);
  assert.equal(mismatch.type, "mode_clarification");
  assert.equal(mismatch.href, "/mayhem");
  answered(await post("mayhem", [exact]), 266);
  for (const [prompt, id] of [
    ["剑魔怎么出", 266],
    ["铁男买啥", 82],
    ["石头人装备", 54],
    ["小黄毛出装", 81],
    ["剑魔大乱斗出装", 266],
    ["aatrox build pls", 266],
    ["剑魔连招", 266],
  ])
    answered(await post("mayhem", [prompt], "zh-CN"), id);
  const reported = ["ez 大乱斗怎么出", "符文怎么选", "ez符文怎么选", "英雄伊泽瑞尔符文怎么选"];
  for (let index = 1; index <= reported.length; index++)
    answered(await post("mayhem", reported.slice(0, index), "zh-CN"), 81);
  for (const [texts, id] of [
    [["剑魔海克斯", "那装备呢"], 266],
    [["剑魔怎么出", "换光辉"], 99],
    [["不要排位，我问的是海克斯大乱斗剑魔出装"], 266],
  ])
    answered(await post("mayhem", texts, "zh-CN"), id);
  const noted = await post("mayhem", ["剑魔对线"], "zh-CN");
  answered(noted, 266);
  assert.match(noted.limitations[0], /通用/);
  for (const [texts, reason] of [
    [["推荐一下"], /想查哪位英雄/],
    [["电耗子出装"], /可能指/],
    [["剑魔光辉"], /多位英雄/],
    [["剑魔怎么出", "换Nobody"], /没认出/],
    [["剑魔排位出装"], /排位页面/],
    [["剑魔普通大乱斗出装"], /普通大乱斗/],
  ]) {
    const data = await post("mayhem", texts, "zh-CN");
    assert.equal(data.status, "needs_clarification");
    assert.match(data.message, reason);
  }
  const ranked = await post("ranked", ["counter Aatrox"]);
  assert.equal(ranked.type, "counter_recommendations");
  assert.equal(ranked.status, "needs_clarification");
  assert.equal(ranked.opponent.id, 266);
  console.log(
    "PASS: authenticated production HTTP smoke; live OP.GG, no LLM key, no browser validation.",
  );
} finally {
  server.kill("SIGTERM");
  await new Promise((resolve) => {
    if (server.exitCode !== null || server.signalCode !== null) resolve();
    else server.once("exit", resolve);
  });
}
