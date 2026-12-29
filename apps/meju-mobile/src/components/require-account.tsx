import { Link, Loading, Screen, Text } from "@tekindar/styles";
import { useConvexAuth } from "convex/react";
import { Link as RouterLink } from "expo-router";
import type { ReactNode } from "react";
import { useAppLocale } from "../locale-context";

type Props = {
  /** The page's title for screen readers, while the account is loading. */
  title: string;
  /** Brings its own Screen. */
  children: ReactNode;
};

export function RequireAccount({ title, children }: Props) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { m } = useAppLocale();

  if (isLoading) {
    return (
      <Screen title={title} hideTitle>
        <Loading label={m.loadingAccount} />
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return (
      <Screen title={m.signInToAccess}>
        <Text size="sm" muted>
          {m.accountSettingsHint}
        </Text>
        <Link href="/settings" link={RouterLink}>
          {m.goToSettings}
        </Link>
      </Screen>
    );
  }

  return children;
}
