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
      source: data.build?.source_url ?? data.ranking?.source_url,
    }),
  );
  return data;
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
  const build = await post("mayhem", [exact]);
  assert.equal(build.type, "mayhem_build");
  assert.equal(build.mode, "mayhem");
  assert.equal(build.status, "ok");
  assert.equal(build.champion.id, 266);
  assert(build.build.core.length > 0);
  assert(!("position" in build));
  for (const [prompt, id] of [
    ["剑魔怎么出", 266],
    ["铁男买啥", 82],
    ["石头人装备", 54],
    ["小黄毛出装", 81],
    ["剑魔该出什么装备", 266],
    ["剑魔大乱斗出装", 266],
    ["aatrox build pls", 266],
  ]) {
    const data = await post("mayhem", [prompt], "zh-CN");
    assert.equal(data.type, "mayhem_build");
    assert.equal(data.status, "ok");
    assert.equal(data.champion.id, id);
  }
  for (const [texts, type, id] of [
    [["剑魔海克斯"], "augment_rankings", 266],
    [["剑魔带什么海克斯好"], "augment_rankings", 266],
    [["剑魔海克斯", "那装备呢"], "mayhem_build", 266],
    [["剑魔怎么出", "海克斯呢"], "augment_rankings", 266],
    [["剑魔怎么出", "换光辉"], "mayhem_build", 99],
    [["不要排位，我问的是海克斯大乱斗剑魔出装"], "mayhem_build", 266],
  ]) {
    const data = await post("mayhem", texts, "zh-CN");
    assert.equal(data.type, type);
    assert.equal(data.champion.id, id);
    assert.equal(data.status, "ok");
  }
  for (const texts of [
    ["出装呢"],
    ["推荐一下"],
    ["电耗子出装"],
    ["剑魔怎么出", "Nobody出装"],
    ["剑魔排位出装"],
    ["剑魔普通大乱斗出装"],
  ])
    assert.equal((await post("mayhem", texts, "zh-CN")).status, "needs_clarification");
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
