import { useEffect } from "react";
import { AccessibilityInfo, Animated } from "react-native";
import { font } from "../font";
import { useTheme } from "../Theme/Theme";
import { usePulse } from "../usePulse";
import type { LoadingProps } from "./Loading.types";

export function Loading({ label = "Loading", style }: LoadingProps) {
  const { colors } = useTheme();
  const pulse = usePulse(true, 1);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibilityWithOptions(label, { queue: true });
  }, [label]);

  return (
    <Animated.Text style={[font("md"), { color: colors.muted, opacity: pulse }, style]}>
      {label}
    </Animated.Text>
  );
}
