"use client";

import type { ReactNode } from "react";
import { useLocale } from "../LocaleProvider";
import Link from "next/link";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";

export function RecipeAccess({ children }: { children: ReactNode }) {
  const { m } = useLocale();
  return (
    <>
      <AuthLoading>
        <output>{m.loading}</output>
      </AuthLoading>
      <Unauthenticated>
        <p>
          <Link href="/sign-in">{m.signIn}</Link>{" "}{m.signInPrompt}
        </p>
      </Unauthenticated>
      <Authenticated>{children}</Authenticated>
    </>
  );
}
