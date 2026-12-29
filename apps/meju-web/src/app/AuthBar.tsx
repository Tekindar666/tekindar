"use client";

import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "./LocaleProvider";
import styles from "./Navbar.module.css";

export function AuthBar({ onNavigate }: { onNavigate?: () => void }) {
  const { m } = useLocale();
  const pathname = usePathname();
  const isSignIn = pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");

  return (
    <>
      <Show when="signed-out">
        <Link
          href="/sign-in"
          className={styles.item}
          aria-current={isSignIn ? "page" : undefined}
          onClick={onNavigate}
        >
          {m.signIn}
        </Link>
      </Show>
      <Show when="signed-in">
        <span className={styles.item}>
          <UserButton
            showName
            appearance={{
              elements: {
                avatarBox: { display: "none" },
                userButtonOuterIdentifier: {
                  color: "var(--ts-color-muted)",
                  fontFamily: "inherit",
                  fontSize: "var(--ts-font-size-sm)",
                  fontWeight: 400,
                  padding: 0,
                },
                userButtonTrigger: { padding: 0 },
              },
            }}
          />
        </span>
      </Show>
    </>
  );
}
