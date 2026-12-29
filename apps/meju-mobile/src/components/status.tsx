import { Text } from "@tekindar/styles";
import { Text as NativeText } from "react-native";

type Props = {
  isError?: boolean;
  children: string;
};

/** Text that TalkBack on Android reads out when it shows up or changes. */
export function Status({ isError = false, children }: Props) {
  return (
    <NativeText accessibilityRole={isError ? "alert" : undefined} accessibilityLiveRegion="polite">
      {isError ? (
        <Text>{children}</Text>
      ) : (
        <Text size="sm" muted>
          {children}
        </Text>
      )}
    </NativeText>
  );
}
