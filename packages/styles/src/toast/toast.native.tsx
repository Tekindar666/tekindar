import { useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Keyboard,
  StyleSheet,
  Text as NativeText,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { font } from "../font";
import { duration, radius, space } from "../tokens";
import { useReducedMotion } from "../useReducedMotion";
import { showToast, useCurrentToast } from "./store";

export function toast(message: string) {
  showToast(message);
  AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
}

type Colors = { foreground: string; background: string };

/**
 * Internal: where toasts show up, in the outermost Theme. A Dialog has its own on top, because it's
 * a window above the app.
 */
export function Toasts({ colors }: { colors: Colors }) {
  const current = useCurrentToast();
  return current && <Toast key={current.id} message={current.message} colors={colors} />;
}

function Toast({ message, colors }: { message: string; colors: Colors }) {
  const keyboardHeight = useKeyboardHeight();
  const reducedMotion = useReducedMotion();
  const [visibility] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const fade = (toValue: number, delay: number) =>
      Animated.timing(visibility, {
        toValue,
        delay,
        duration: reducedMotion ? 0 : duration.fast,
        useNativeDriver: true,
      });
    const animation = Animated.sequence([fade(1, 0), fade(0, duration.toast - 2 * duration.fast)]);
    animation.start();
    return () => animation.stop();
  }, [reducedMotion, visibility]);

  return (
    <SafeAreaView
      edges={["bottom", "left", "right"]}
      pointerEvents="none"
      style={[styles.area, { bottom: keyboardHeight }]}
    >
      <Animated.View
        style={[styles.toast, { backgroundColor: colors.foreground, opacity: visibility }]}
      >
        <NativeText style={[styles.message, { color: colors.background }]}>{message}</NativeText>
      </Animated.View>
    </SafeAreaView>
  );
}

/** The keyboard covers the bottom of the app instead of making it smaller. */
function useKeyboardHeight() {
  const [height, setHeight] = useState(() => Keyboard.metrics()?.height ?? 0);

  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener("keyboardDidShow", (event) => setHeight(event.endCoordinates.height)),
      Keyboard.addListener("keyboardDidHide", () => setHeight(0)),
    ];
    return () => {
      for (const subscription of subscriptions) subscription.remove();
    };
  }, []);

  return height;
}

const styles = StyleSheet.create({
  area: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "flex-end",
    padding: space.lg,
  },
  toast: {
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.full,
  },
  message: { ...font("sm"), textAlign: "center" },
});
