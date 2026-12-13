export const AUGMENT_CONTEXT_PREFIX = "[ARAM Mayhem augments] ";

export const augmentText = {
  en: {
    ask: "I can show ARAM Mayhem augment rankings. Which champion? Please give one unambiguous champion name.",
    title: (name: string) => `${name} — ARAM Mayhem augment rankings`,
    unavailable:
      "Insufficient data: OP.GG's champion-specific Mayhem rankings could not be verified. Please retry later.",
    rule: "Sorted by OP.GG tier (0 = OP, then 1–5), then popularity descending; ties use augment ID. This is not an official exact rank.",
    limitation: (incomplete: number, unsupported: number) =>
      `Not exhaustive: excluded ${incomplete} entries with missing names/rarities and ${unsupported} with unsupported tiers/rarities. Source coverage may change.`,
    groups: { silver: "Silver", gold: "Gold", prismatic: "Prismatic" },
    source: "OP.GG source",
    retrieved: "Retrieved",
    empty: "No verified entries in this rarity.",
    tier: "Tier",
  },
  "zh-CN": {
    ask: "我可以提供极地大乱斗海克斯强化符文排行。你想查哪位英雄？请提供一个明确的英雄名。",
    title: (name: string) => `${name} — 极地大乱斗海克斯强化符文排行`,
    unavailable: "数据不足：暂时无法验证 OP.GG 的该英雄海克斯排行，请稍后重试。",
    rule: "按 OP.GG 强度层级（0 = OP，其后为 1–5）升序、热度降序排列；并列时按强化符文 ID 排序。这不是官方精确名次。",
    limitation: (incomplete: number, unsupported: number) =>
      `并非完整列表：已排除 ${incomplete} 项缺少名称或稀有度的数据，以及 ${unsupported} 项未知层级或稀有度的数据。来源覆盖范围可能变化。`,
    groups: { silver: "白银", gold: "黄金", prismatic: "棱彩" },
    source: "OP.GG 来源",
    retrieved: "获取时间",
    empty: "该稀有度暂无可验证的数据。",
    tier: "层级",
  },
};
