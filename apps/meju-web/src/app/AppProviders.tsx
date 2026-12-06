"use client";

import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { enUS, zhCN } from "@clerk/localizations";
import { tokens } from "@meju/ui";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { Navbar } from "./Navbar";
import { useLocale } from "./LocaleProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  return (
    <ClerkProvider
      localization={locale === "zh-CN" ? zhCN : enUS}
      appearance={{
        variables: {
          colorBackground: tokens.color.background,
          colorForeground: tokens.color.foreground,
          colorInput: tokens.color.surface,
          colorInputForeground: tokens.color.foreground,
          colorMuted: tokens.color.navigationPill,
          colorMutedForeground: tokens.color.muted,
          colorBorder: tokens.color.border,
          colorNeutral: tokens.color.foreground,
          colorPrimary: tokens.color.foreground,
          colorPrimaryForeground: tokens.color.background,
          colorRing: tokens.color.muted,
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
