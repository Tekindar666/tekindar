import type { ReactNode } from "react";
import { Header } from "./Header";
import { AboutAnalytics } from "./AboutAnalytics";
import styles from "./RootLayout.module.css";
import "../../index.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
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
