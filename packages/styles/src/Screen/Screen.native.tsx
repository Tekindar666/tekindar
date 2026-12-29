import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaFrame,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Heading } from "../Heading/Heading";
import { size, space } from "../tokens";
import type { ScreenProps } from "./Screen.types";

export function Screen(props: ScreenProps) {
  // Its own provider measures this screen, so a header or tab bar around it isn't counted twice.
  return (
    <SafeAreaProvider>
      <ScrollingContent {...props} />
    </SafeAreaProvider>
  );
}

function ScrollingContent({ title, children }: ScreenProps) {
  const { bottom } = useSafeAreaInsets();
  const { y } = useSafeAreaFrame();
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.fill}>
      {/* Android only: iOS does this with automaticallyAdjustKeyboardInsets. */}
      <KeyboardAvoidingView
        enabled={Platform.OS === "android"}
        behavior="padding"
        keyboardVerticalOffset={y}
        style={styles.fill}
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: space.lg + bottom }]}
        >
          <Heading level={1} style={{ marginBottom: space.sm }}>
            {title}
          </Heading>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    alignSelf: "center",
    gap: space.md,
    width: "100%",
    maxWidth: size.screen + 2 * space.lg,
    paddingTop: space.xxl,
    paddingHorizontal: space.lg,
  },
});
