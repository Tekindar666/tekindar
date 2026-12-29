"use client";

import { Button, Link, Screen, Text } from "@tekindar/styles";
import NextLink from "next/link";
import { useLocale } from "../../LocaleProvider";

export default function RecipeError({ reset }: { reset: () => void }) {
  const { m } = useLocale();
  return (
    <Screen title={m.loadError}>
      <Text>{m.loadErrorDetail}</Text>
      <Button onPress={reset}>{m.tryAgain}</Button>
      <Link href="/recipe" link={NextLink}>
        {m.allRecipes}
      </Link>
    </Screen>
  );
}
