"use client";

import Link from "next/link";
import { useLocale } from "../../LocaleProvider";
import { Button, ReadingPage } from "@meju/ui";

export default function RecipeError({ reset }: { reset: () => void }) {
  const { m } = useLocale();
  return (
    <ReadingPage>
      <h1>{m.loadError}</h1>
      <p>{m.loadErrorDetail}</p>
      <Button onClick={reset}>{m.tryAgain}</Button>
      <p>
        <Link href="/recipe">{m.allRecipes}</Link>
      </p>
    </ReadingPage>
  );
}
