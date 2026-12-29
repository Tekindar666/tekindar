"use client";

import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { enUS, zhCN } from "@clerk/localizations";
import { palettes } from "@tekindar/styles";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { Navbar } from "./Navbar";
import { useLocale } from "./LocaleProvider";

const colors = palettes.still.dark;

export function AppProviders({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  return (
    <ClerkProvider
      localization={locale === "zh-CN" ? zhCN : enUS}
      appearance={{
        variables: {
          colorBackground: colors.background,
          colorForeground: colors.foreground,
          colorInput: colors.background,
          colorInputForeground: colors.foreground,
          colorMuted: colors.hover,
          colorMutedForeground: colors.muted,
          colorBorder: colors.line,
          colorNeutral: colors.foreground,
          colorPrimary: colors.foreground,
          colorPrimaryForeground: colors.background,
          colorRing: colors.muted,
        },
      }}
    >
      <ConvexClientProvider>
        <Navbar />
        {children}
      </ConvexClientProvider>
    </ClerkProvider>
  );
}
