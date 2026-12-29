"use client";

import type { ReactNode } from "react";
import { Link, Loading, Screen, Text } from "@tekindar/styles";
import NextLink from "next/link";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { useLocale } from "../LocaleProvider";

type Props = {
  /** The page's title for screen readers, until the page itself is there. */
  title: string;
  /** Brings its own Screen. */
  children: ReactNode;
};

export function RecipeAccess({ title, children }: Props) {
  const { m } = useLocale();
  return (
    <>
      <AuthLoading>
        <Screen title={title} hideTitle>
          <Loading label={m.loading} />
        </Screen>
      </AuthLoading>
      <Unauthenticated>
        <Screen title={title} hideTitle>
          <Text>
            <Link href="/sign-in" link={NextLink}>
              {m.signIn}
            </Link>{" "}
            {m.signInPrompt}
          </Text>
        </Screen>
      </Unauthenticated>
      <Authenticated>{children}</Authenticated>
    </>
  );
}
