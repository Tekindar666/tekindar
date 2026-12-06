import type { ReactNode } from "react";
import { Header } from "./Header";
import { AboutAnalytics } from "./AboutAnalytics";
import styles from "./RootLayout.module.css";
import "../../index.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Audiowide&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className={styles.container}>
          <Header />
          <main>{children}</main>
        </div>
        <AboutAnalytics />
      </body>
    </html>
  );
}
