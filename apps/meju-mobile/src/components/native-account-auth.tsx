import { useClerk } from "@clerk/expo";
import { AuthView, UserButton } from "@clerk/expo/native-components";
import { Button, Stack, Text } from "@tekindar/styles";
import { useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { colors } from "../colors";
import { useAppLocale } from "../locale-context";
import type { AccountAuthProps } from "./account-auth";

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
      <Stack>
        {isSignedIn ? (
          <>
            <UserButton />
            <Text size="sm" muted>
              {m.manageAccount}
            </Text>
          </>
        ) : (
          <>
            <Text size="sm" muted>
              {m.signInToSave}
            </Text>
            <Button onPress={() => openAuth("signIn")}>{m.signIn}</Button>
            <Button onPress={() => openAuth("signUp")}>{m.createAccount}</Button>
          </>
        )}
      </Stack>
      <Modal
        visible={isAuthOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsAuthOpen(false)}
      >
        <View style={styles.auth}>
          <AuthView key={authMode} mode={authMode} onDismiss={() => setIsAuthOpen(false)} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  auth: { flex: 1, backgroundColor: colors.background },
});
