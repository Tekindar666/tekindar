import { RARITIES } from "../lib/augments/contract";
import { augmentText } from "../lib/augments/text";
import type { Locale } from "../lib/i18n/locales";
import type { MayhemResponse } from "../lib/mayhem/contract";
import { Chips, Icon } from "./build-card";
import buildStyles from "./build-card.module.css";
import styles from "./mayhem-card.module.css";

const labels = {
  en: {
    spells: "Summoner spells",
    starter: "Starter items",
    boots: "Boots",
    core: "Core build options",
    skills: "Skill priority / level order",
    source: "OP.GG source",
    retrieved: "Retrieved",
  },
  "zh-CN": {
    spells: "召唤师技能",
    starter: "出门装",
    boots: "鞋子",
    core: "核心出装方案",
    skills: "技能优先级 / 加点顺序",
    source: "OP.GG 来源",
    retrieved: "获取时间",
  },
};

function Source({ url, time, locale }: { url: string; time: string; locale: Locale }) {
  const t = labels[locale];
  return (
    <p className={buildStyles.notes}>
      <a href={url} target="_blank" rel="noreferrer">
        {t.source}
      </a>
      {" · "}
      {t.retrieved}: <time dateTime={time}>{time}</time>
    </p>
  );
}

export function MayhemCard({ response, locale }: { response: MayhemResponse; locale: Locale }) {
  const t = labels[locale];
  const a = augmentText[locale];
  const { build, augments } = response;
  return (
    <section className={styles.card} aria-label={response.message}>
      <p className={buildStyles.header}>
        <Icon icon={response.portrait} size={40} />
        <span>{response.message}</span>
      </p>
      {build && (
        <>
          <dl className={buildStyles.rows}>
            {(["spells", "starter", "boots", "core"] as const).map((key) => (
              <div key={key} className={buildStyles.row}>
                <dt>{t[key]}</dt>
                <dd>
                  <ol className={styles.options}>
                    {build[key].map((option, index) => (
                      <li key={index}>
                        <Chips entries={option} between={key === "core" ? "→" : undefined} />
                      </li>
                    ))}
                  </ol>
                </dd>
              </div>
            ))}
            <div className={buildStyles.row}>
              <dt>{t.skills}</dt>
              <dd>
                <ol className={styles.options}>
                  {build.skills.map((skill, index) => (
                    <li key={index}>
                      {skill.priority.join(" > ")}
                      <span className={buildStyles.sample}> · {skill.order.join(" ")}</span>
                    </li>
                  ))}
                </ol>
              </dd>
            </div>
          </dl>
          <Source url={build.source_url} time={build.retrieved_at} locale={locale} />
        </>
      )}
      {augments && (
        <>
          <h3>{a.heading}</h3>
          {RARITIES.map((rarity) => (
            <details key={rarity} className={styles[rarity]}>
              <summary>
                {a.summary(
                  a.groups[rarity],
                  augments.groups[rarity].length,
                  augments.totals[rarity],
                )}
              </summary>
              {augments.groups[rarity].length ? (
                <ol>
                  {augments.groups[rarity].map((entry) => (
                    <li key={entry.id}>
                      <span>{entry.name}</span>
                      {" — "}
                      <span>
                        {a.tier} {entry.tier === 0 ? "OP" : entry.tier}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>{a.empty}</p>
              )}
            </details>
          ))}
          <Source url={augments.source_url} time={augments.retrieved_at} locale={locale} />
        </>
      )}
      {response.limitations.map((line) => (
        <p key={line} className={buildStyles.notes}>
          {line}
        </p>
      ))}
    </section>
  );
}
