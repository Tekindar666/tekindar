"use client";

import { Screen, Text } from "@tekindar/styles";
import { useLocale } from "../LocaleProvider";

export default function AboutPage() {
  const { m } = useLocale();
  return (
    <Screen title={m.aboutTitle}>
      <Text>{m.aboutIntro}</Text>
      <Text>{m.aboutBody}</Text>
    </Screen>
  );
}
