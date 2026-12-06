import { cookies } from "next/headers";
import { isLocale, localeCookie } from "@meju/i18n";
import { LocaleProvider } from "./LocaleProvider";
import { AppProviders } from "./AppProviders";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meju",
  description: "Save your favorate dishes",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const preference = (await cookies()).get(localeCookie)?.value;
  const locale = isLocale(preference) ? preference : "en";
  return (
    <html lang={locale}>
      <body>
        <LocaleProvider initialLocale={locale}>
          <AppProviders>{children}</AppProviders>
        </LocaleProvider>
      </body>
    </html>
  );
}
