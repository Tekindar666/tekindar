import { RARITIES, type AugmentResponse } from "../lib/augments/contract";
import { augmentText } from "../lib/augments/text";
import type { Locale } from "../lib/i18n/locales";
import styles from "./augment-card.module.css";

export function AugmentCard({ response, locale }: { response: AugmentResponse; locale: Locale }) {
  const t = augmentText[locale];
  const { ranking } = response;
  return (
    <section className={styles.card} aria-label={response.message}>
      <h3>{response.message}</h3>
      {response.limitations.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {ranking && (
        <>
          <p>
            <a href={ranking.source_url} target="_blank" rel="noreferrer">
              {t.source}
            </a>
            {" · "}
            {t.retrieved}: <time dateTime={ranking.retrieved_at}>{ranking.retrieved_at}</time>
          </p>
          {RARITIES.map((rarity) => (
            <details key={rarity} className={styles[rarity]} open>
              <summary>
                {t.groups[rarity]} ({ranking.groups[rarity].length})
              </summary>
              {ranking.groups[rarity].length ? (
                <ol>
                  {ranking.groups[rarity].map((entry) => (
                    <li key={entry.id}>
                      <span>{entry.name}</span>
                      {" — "}
                      <span>
                        {t.tier} {entry.tier === 0 ? "OP" : entry.tier}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>{t.empty}</p>
              )}
            </details>
          ))}
        </>
      )}
    </section>
  );
}
