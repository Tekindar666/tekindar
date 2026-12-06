"use client";

import { useLocale } from "../LocaleProvider";
import { ReadingPage } from "@meju/ui";

export default function AboutPage() {
  const { m } = useLocale();
  return (
    <ReadingPage>
      <h1>{m.aboutTitle}</h1>
      <p>{m.aboutIntro}</p>
      <p>
        {m.aboutBody}
      </p>
    </ReadingPage>
  );
}
