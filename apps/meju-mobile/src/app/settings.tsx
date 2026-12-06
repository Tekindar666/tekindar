import { useAuth, useClerk, useUser } from "@clerk/expo";
import { useState } from "react";
import { useConvexAuth } from "convex/react";
import { ActivityIndicator, View } from "react-native";
import { AccountAuth } from "../components/account-auth";
import { AppButton, AppScreen, AppText } from "../components/app-ui";
import { layoutStyles, tokens } from "../theme";
import { LanguageSelect } from "../components/language-select";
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
      <View style={layoutStyles.loading}>
        <ActivityIndicator color={tokens.color.muted} accessibilityLabel={m.loadingAccount} />
      </View>
    );
  }

  return (
    <AppScreen>
      <LanguageSelect />
      <AppText variant="heading" accessibilityRole="header">
        {m.account}
      </AppText>
      <AccountAuth isSignedIn={isSignedIn} />
      {isSignedIn ? (
        <View style={layoutStyles.group}>
          <AppText>
            {user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? m.signedIn}
          </AppText>
          <AppText variant="muted" accessibilityLiveRegion="polite">
            {isConnecting
              ? m.connectingAccount
              : isAuthenticated
                ? m.connectedAccount
                : m.accountConnectionError}
          </AppText>
          <AppButton
            title={isSigningOut ? m.signingOut : m.signOut}
            disabled={isSigningOut}
            onPress={() => {
              void handleSignOut();
            }}
          />
        </View>
      ) : null}
      {error ? <AppText accessibilityRole="alert">{error}</AppText> : null}
    </AppScreen>
  );
}
