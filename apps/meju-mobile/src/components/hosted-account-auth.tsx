import { useHostedAuth, type HostedAuthMode } from "@clerk/expo/hosted-auth";
import { makeRedirectUri } from "expo-auth-session";
import { useRef, useState } from "react";
import { View } from "react-native";
import { useAppLocale } from "../locale-context";
import { layoutStyles } from "../theme";
import type { AccountAuthProps } from "./account-auth";
import { AppButton, AppText } from "./app-ui";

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
    return <AppText variant="muted">{m.accountManagementInBuild}</AppText>;
  }

  return (
    <View style={layoutStyles.group}>
      <AppText variant="muted">{m.signInToSave}</AppText>
      <AppButton
        title={m.signIn}
        disabled={isOpening}
        onPress={() => {
          void openAuth("sign-in");
        }}
      />
      <AppButton
        title={m.createAccount}
        disabled={isOpening}
        onPress={() => {
          void openAuth("sign-up");
        }}
      />
      {isOpening ? (
        <AppText variant="muted" accessibilityLiveRegion="polite">
          {m.openingAuth}
        </AppText>
      ) : null}
      {error ? (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
