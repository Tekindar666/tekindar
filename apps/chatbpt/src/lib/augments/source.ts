import { z } from "zod";
import type { Catalog } from "../champions/catalog";
import type { Locale } from "../i18n/locales";
import { TtlCache } from "../opgg/cache";
import { augmentDataSchema, compareAugments, type AugmentData } from "./contract";

const MAX_BYTES = 4 * 1024 * 1024;
const TTL = 6 * 60 * 60 * 1000;
const sourceRowsSchema = z
  .array(
    z.object({
      id: z.number().int().positive(),
      tier: z.number().int().nonnegative(),
      popular: z.number().nonnegative(),
      name: z.string().max(300).optional(),
      rarity: z.number().int().positive().optional(),
    }),
  )
  .min(1)
  .max(2000);

export function augmentSourceUrl(slug: string, locale: Locale) {
  if (!/^[a-z0-9]+$/.test(slug)) throw new Error("Invalid champion slug.");
  return `https://op.gg/${locale === "zh-CN" ? "zh-cn/" : ""}lol/modes/aram-mayhem/${slug}/augments`;
}

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// This is deliberately a narrow adapter for OP.GG's SSR component props, not a Flight interpreter.
export function parseAugmentPage(html: string, slug: string, locale: Locale) {
  if (new TextEncoder().encode(html).byteLength > MAX_BYTES) throw new Error("Page too large.");
  const url = augmentSourceUrl(slug, locale);
  const language = locale === "zh-CN" ? "zh-cn" : "en";
  if (
    html.match(/<html\b[^>]*\blang="([^"]+)"/)?.[1] !== language ||
    html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/)?.[1] !== url
  )
    throw new Error("Wrong source page or locale.");

  const chunks: string[] = [];
  for (const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
    const match = script[1].match(/^self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\);?$/);
    if (match) chunks.push(z.string().parse(JSON.parse(match[1])));
  }
  if (!chunks.length) throw new Error("Missing SSR payload.");
  const candidates: unknown[] = [];
  let routeMatches = false;
  const expectedRoute = new URL(url).pathname.split("/");
  const visit = (value: unknown, depth = 0) => {
    if (depth > 100) throw new Error("Unexpected SSR depth.");
    if (Array.isArray(value)) {
      if (value[0] === "$" && value.length === 4 && object(value[3])) {
        const props = value[3];
        if (Object.keys(props).length === 1 && "data" in props) candidates.push(props.data);
      }
      for (const child of value) visit(child, depth + 1);
    } else if (object(value)) {
      if ("c" in value && JSON.stringify(value.c) === JSON.stringify(expectedRoute))
        routeMatches = true;
      for (const child of Object.values(value)) visit(child, depth + 1);
    }
  };
  for (const line of chunks.join("").split("\n")) {
    const match = line.match(/^[a-f0-9]+:([[{].*)$/);
    if (!match) continue;
    // Non-JSON Flight records are ignored; a missing or changed data component fails below.
    let value: unknown;
    try {
      value = JSON.parse(match[1]);
    } catch {
      continue;
    }
    visit(value);
  }
  if (!routeMatches || candidates.length !== 1)
    throw new Error("Missing or ambiguous augment component.");
  const rows = sourceRowsSchema.parse(candidates[0]);
  const groups: AugmentData["groups"] = { silver: [], gold: [], prismatic: [] };
  const excluded = { incomplete: 0, unsupported: 0 };
  const ids = new Set<number>();
  for (const row of rows) {
    if (ids.has(row.id)) throw new Error("Duplicate augment.");
    ids.add(row.id);
    if (!row.name?.trim() || row.rarity === undefined) {
      excluded.incomplete++;
      continue;
    }
    const rarity =
      row.rarity === 1
        ? "silver"
        : row.rarity === 4
          ? "gold"
          : row.rarity === 8
            ? "prismatic"
            : null;
    const tier = row.tier;
    if (
      !rarity ||
      (tier !== 0 && tier !== 1 && tier !== 2 && tier !== 3 && tier !== 4 && tier !== 5)
    ) {
      excluded.unsupported++;
      continue;
    }
    groups[rarity].push({ id: row.id, name: row.name.trim(), tier, popularity: row.popular });
  }
  for (const group of Object.values(groups)) group.sort(compareAugments);
  return { groups, excluded };
}

function abortable<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      signal.removeEventListener("abort", abort);
      reject(signal.reason);
    };
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) abort();
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

async function readPage(response: Response, signal: AbortSignal, maxBytes: number) {
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/html") ||
    !response.body
  ) {
    await response.body?.cancel();
    throw new Error("Source unavailable.");
  }
  if (Number(response.headers.get("content-length")) > maxBytes) {
    await response.body.cancel();
    throw new Error("Page too large.");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let html = "";
  try {
    while (true) {
      signal.throwIfAborted();
      const { done, value } = await abortable(reader.read(), signal);
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw new Error("Page too large.");
      html += decoder.decode(value, { stream: true });
    }
    return html + decoder.decode();
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
}

export function createAugmentSource(
  catalog: Catalog,
  {
    fetchPage = fetch,
    cache = new TtlCache(),
    now = () => new Date(),
    timeoutMs = 15_000,
    maxBytes = MAX_BYTES,
  }: {
    fetchPage?: typeof fetch;
    cache?: TtlCache;
    now?: () => Date;
    timeoutMs?: number;
    maxBytes?: number;
  } = {},
) {
  return async (championId: number, locale: Locale, signal?: AbortSignal): Promise<AugmentData> => {
    signal?.throwIfAborted();
    const champion = catalog.byId.get(championId);
    if (!champion) throw new Error("Unknown champion.");
    const url = augmentSourceUrl(champion.opggSlug, locale);
    const pending = cache.get(`mayhem:${championId}:${locale}`, TTL, async () => {
      const timeout = AbortSignal.timeout(timeoutMs);
      const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
      const response = await abortable(
        fetchPage(url, { signal: combined, redirect: "error", cache: "no-store" }),
        combined,
      );
      if (response.url && response.url !== url) {
        await response.body?.cancel();
        throw new Error("Unexpected source URL.");
      }
      const html = await readPage(response, combined, maxBytes);
      combined.throwIfAborted();
      return augmentDataSchema.parse({
        champion_id: championId,
        locale,
        source_url: url,
        retrieved_at: now().toISOString(),
        ...parseAugmentPage(html, champion.opggSlug, locale),
      });
    });
    return signal ? abortable(pending, signal) : pending;
  };
}
