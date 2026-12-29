"use client";

import { formatRecipeDate } from "@meju/i18n";
import { Text } from "@tekindar/styles";
import { useLocale } from "../LocaleProvider";

export function RecipeDate({ timestamp }: { timestamp: number }) {
  const { locale } = useLocale();
  const date = new Date(timestamp).toISOString().slice(0, 10);
  return (
    <Text size="sm" muted>
      <time dateTime={date}>{formatRecipeDate(locale, timestamp)}</time>
    </Text>
  );
}
