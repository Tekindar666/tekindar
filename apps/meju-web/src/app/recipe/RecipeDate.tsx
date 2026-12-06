"use client";

import { formatRecipeDate } from "@meju/i18n";
import { useLocale } from "../LocaleProvider";

export function RecipeDate({ timestamp }: { timestamp: number }) {
  const { locale } = useLocale();
  const date = new Date(timestamp).toISOString().slice(0, 10);
  return <time dateTime={date}>{formatRecipeDate(locale, timestamp)}</time>;
}
