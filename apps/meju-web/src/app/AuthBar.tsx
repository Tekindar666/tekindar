"use client";

import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { tokens } from "@meju/ui";
import { useLocale } from "./LocaleProvider";

export function AuthBar({ onNavigate }: { onNavigate?: () => void }) {
  const { m } = useLocale();
  const pathname = usePathname();
  const isSignIn = pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");

  return (
    <>
      <Show when="signed-out">
        <Link href="/sign-in" aria-current={isSignIn ? "page" : undefined} onClick={onNavigate}>
          {m.signIn}
        </Link>
      </Show>
      <Show when="signed-in">
        <span data-fluid-nav-item>
          <UserButton
            showName
            appearance={{
              elements: {
                avatarBox: { display: "none" },
                userButtonOuterIdentifier: {
                  color: tokens.color.muted,
                  fontFamily: "inherit",
                  fontSize: "0.875rem",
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
