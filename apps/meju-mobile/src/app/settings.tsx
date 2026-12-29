import { useAuth, useClerk, useUser } from "@clerk/expo";
import { Button, Heading, Loading, Screen, Stack, Text } from "@tekindar/styles";
import { useConvexAuth } from "convex/react";
import { useState } from "react";
import { AccountAuth } from "../components/account-auth";
import { LanguageSelect } from "../components/language-select";
import { Status } from "../components/status";
import { useAppLocale } from "../locale-context";

export default function SettingsPage() {
  const { m } = useAppLocale();
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const { user } = useUser();
  const clerk = useClerk();
  const { isLoading: isConnecting, isAuthenticated } = useConvexAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setError(null);
    setIsSigningOut(true);
    try {
      await clerk.signOut();
    } catch {
      setError(m.signOutError);
    } finally {
      setIsSigningOut(false);
    }
  }

  if (!isLoaded) {
    return (
      <Screen title={m.settings} hideTitle>
        <Loading label={m.loadingAccount} />
      </Screen>
    );
  }

  return (
    <Screen title={m.settings} hideTitle>
      <LanguageSelect />
      <Heading>{m.account}</Heading>
      <AccountAuth isSignedIn={isSignedIn} />
      {isSignedIn && (
        <Stack>
          <Text>{user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? m.signedIn}</Text>
          <Status>
            {isConnecting
              ? m.connectingAccount
              : isAuthenticated
                ? m.connectedAccount
                : m.accountConnectionError}
          </Status>
          <Button onPress={() => void handleSignOut()} loading={isSigningOut}>
            {isSigningOut ? m.signingOut : m.signOut}
          </Button>
        </Stack>
      )}
      {error && <Status isError>{error}</Status>}
    </Screen>
  );
}
