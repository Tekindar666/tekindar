import { useHostedAuth, type HostedAuthMode } from "@clerk/expo/hosted-auth";
import { Button, Stack, Text } from "@tekindar/styles";
import { makeRedirectUri } from "expo-auth-session";
import { useRef, useState } from "react";
import { useAppLocale } from "../locale-context";
import type { AccountAuthProps } from "./account-auth";
import { Status } from "./status";

export default function HostedAccountAuth({ isSignedIn }: AccountAuthProps) {
  const { m } = useAppLocale();
  const { startHostedAuth } = useHostedAuth();
  const inProgress = useRef(false);
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function openAuth(mode: HostedAuthMode) {
    if (inProgress.current) return;
    inProgress.current = true;
    setIsOpening(true);
    setError(null);
    try {
      await startHostedAuth({
        mode,
        redirectUrl: makeRedirectUri({ path: "settings" }),
      });
    } catch {
      setError(m.authError);
    } finally {
      inProgress.current = false;
      setIsOpening(false);
    }
  }

  if (isSignedIn) {
    return (
      <Text size="sm" muted>
        {m.accountManagementInBuild}
      </Text>
    );
  }

  return (
    <Stack>
      <Text size="sm" muted>
        {m.signInToSave}
      </Text>
      <Button disabled={isOpening} onPress={() => void openAuth("sign-in")}>
        {m.signIn}
      </Button>
      <Button disabled={isOpening} onPress={() => void openAuth("sign-up")}>
        {m.createAccount}
      </Button>
      {isOpening && <Status>{m.openingAuth}</Status>}
      {error && <Status isError>{error}</Status>}
    </Stack>
  );
}
