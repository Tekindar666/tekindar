import type { MayhemBuildResponse } from "../lib/mayhem/contract";
import type { Locale } from "../lib/i18n/locales";
import styles from "./build-card.module.css";

export function MayhemBuildCard({
  response,
  locale,
}: {
  response: MayhemBuildResponse;
  locale: Locale;
}) {
  const zh = locale === "zh-CN";
  const labels = zh
    ? { spells: "召唤师技能", starter: "出门装", boots: "鞋子", core: "核心出装方案" }
    : {
        spells: "Summoner spells",
        starter: "Starter items",
        boots: "Boots",
        core: "Core build options",
      };
  const { build } = response;
  return (
    <section className={styles.card}>
      <h3>{response.message}</h3>
      {build && (
        <>
          {(["spells", "starter", "boots", "core"] as const).map((key) => (
            <section key={key}>
              <h4>{labels[key]}</h4>
              <ol>
                {build[key].map((option, index) => (
                  <li key={index}>
                    {option.map((entry) => entry.name).join(key === "core" ? " → " : " + ")}
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <h4>{zh ? "技能优先级 / 加点顺序" : "Skill priority / level order"}</h4>
          <ol>
            {build.skills.map((skill, index) => (
              <li key={index}>
                {skill.priority.join(" > ")}
                <p>{skill.order.join(" → ")}</p>
              </li>
            ))}
          </ol>
          <p>
            <a href={build.source_url} target="_blank" rel="noreferrer">
              OP.GG · ARAM Mayhem
            </a>{" "}
            · <time dateTime={build.retrieved_at}>{build.retrieved_at}</time>
          </p>
        </>
      )}
      {response.limitations.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </section>
  );
}
