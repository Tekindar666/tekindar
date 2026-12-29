import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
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

function ScrollingContent({ title, hideTitle = false, children }: ScreenProps) {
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
          <View style={hideTitle ? styles.hidden : styles.title}>
            <Heading level={1}>{title}</Heading>
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { marginBottom: space.sm },
  // Not opacity 0 or display none: screen readers skip those.
  hidden: { position: "absolute", width: 1, height: 1, overflow: "hidden" },
  content: {
    alignSelf: "center",
    gap: space.md,
    width: "100%",
    maxWidth: size.screen + 2 * space.lg,
    // Less than on the web, because the header or the safe area above it leaves room too.
    paddingTop: space.lg,
    paddingHorizontal: space.lg,
  },
});
