import { useClerk } from "@clerk/expo";
import { AuthView, UserButton } from "@clerk/expo/native-components";
import { useEffect, useState } from "react";
import { Modal, View } from "react-native";
import { useAppLocale } from "../locale-context";
import { layoutStyles } from "../theme";
import type { AccountAuthProps } from "./account-auth";
import { AppButton, AppText } from "./app-ui";

export default function NativeAccountAuth({ isSignedIn }: AccountAuthProps) {
  const { m } = useAppLocale();
  const clerk = useClerk();
  const [authMode, setAuthMode] = useState<"signIn" | "signUp">("signIn");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    return clerk.addListener(({ session }) => {
      if (session?.status === "active") setIsAuthOpen(false);
    });
  }, [clerk]);

  function openAuth(mode: "signIn" | "signUp") {
    setAuthMode(mode);
    setIsAuthOpen(true);
  }

  return (
    <>
      <View style={layoutStyles.group}>
        {isSignedIn ? (
          <>
            <UserButton />
            <AppText variant="muted">{m.manageAccount}</AppText>
          </>
        ) : (
          <>
            <AppText variant="muted">{m.signInToSave}</AppText>
            <AppButton title={m.signIn} onPress={() => openAuth("signIn")} />
            <AppButton title={m.createAccount} onPress={() => openAuth("signUp")} />
          </>
        )}
      </View>
      <Modal
        visible={isAuthOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsAuthOpen(false)}
      >
        <View style={layoutStyles.screen}>
          <AuthView
            key={authMode}
            mode={authMode}
            onDismiss={() => setIsAuthOpen(false)}
          />
        </View>
      </Modal>
    </>
  );
}
