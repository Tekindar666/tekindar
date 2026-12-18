export const AUGMENT_CONTEXT_PREFIX = "[ARAM Mayhem augments] ";

export const augmentText = {
  en: {
    rule: "Sorted by OP.GG tier (0 = OP, then 1–5), then popularity descending; ties use augment ID. This is not an official exact rank.",
    limitation: (incomplete: number, unsupported: number) =>
      `Not exhaustive: excluded ${incomplete} entries with missing names/rarities and ${unsupported} with unsupported tiers/rarities. Source coverage may change.`,
    groups: { silver: "Silver", gold: "Gold", prismatic: "Prismatic" },
    source: "OP.GG source",
    retrieved: "Retrieved",
    empty: "No verified entries in this rarity.",
    tier: "Tier",
    heading: "ARAM Mayhem augments",
    summary: (label: string, shown: number, total: number) => `${label} · top ${shown} of ${total}`,
  },
  "zh-CN": {
    rule: "按 OP.GG 强度层级（0 = OP，其后为 1–5）升序、热度降序排列；并列时按强化符文 ID 排序。这不是官方精确名次。",
    limitation: (incomplete: number, unsupported: number) =>
      `并非完整列表：已排除 ${incomplete} 项缺少名称或稀有度的数据，以及 ${unsupported} 项未知层级或稀有度的数据。来源覆盖范围可能变化。`,
    groups: { silver: "白银", gold: "黄金", prismatic: "棱彩" },
    source: "OP.GG 来源",
    retrieved: "获取时间",
    empty: "该稀有度暂无可验证的数据。",
    tier: "层级",
    heading: "海克斯大乱斗强化符文",
    summary: (label: string, shown: number, total: number) =>
      `${label} · 前 ${shown} / 共 ${total}`,
  },
};
