import { useEffect, useState } from "react";
import { Animated } from "react-native";
import { opacity } from "./tokens";
import { useReducedMotion } from "./useReducedMotion";

/** An opacity that pulses while `on`. `rest` is the opacity without the pulse. */
export function usePulse(on: boolean, rest: number) {
  const reducedMotion = useReducedMotion();
  const [value] = useState(() => new Animated.Value(rest));

  useEffect(() => {
    if (!on || reducedMotion) return undefined;
    value.setValue(1);
    const pulse = Animated.loop(
      Animated.sequence(
        [opacity.disabled, 1].map((toValue) =>
          Animated.timing(value, { toValue, duration: 700, useNativeDriver: true }),
        ),
      ),
    );
    pulse.start();
    return () => {
      pulse.stop();
      value.setValue(rest);
    };
  }, [on, reducedMotion, rest, value]);

  return value;
}
