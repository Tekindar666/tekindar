import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../Button/Button";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import { useTheme } from "../Theme/Theme";
import { Toasts } from "../toast/toast";
import { opacity, radius, size, space } from "../tokens";
import { useReducedMotion } from "../useReducedMotion";
import type { DialogProps } from "./Dialog.types";

export function Dialog({
  title,
  children,
  confirm,
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}: DialogProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType={reducedMotion ? "none" : "fade"}
      onRequestClose={onCancel}
    >
      <SafeAreaView style={styles.backdrop}>
        <View
          style={[styles.dialog, { backgroundColor: colors.background, borderColor: colors.line }]}
        >
          {/* Scrolls when large system text makes it too high for the screen. */}
          <ScrollView alwaysBounceVertical={false} style={styles.scroll}>
            <Heading>{title}</Heading>
            {children && (
              <Text size="sm" muted style={{ marginTop: space.sm }}>
                {children}
              </Text>
            )}
          </ScrollView>
          <View style={styles.actions}>
            <Button variant="quiet" onPress={onCancel}>
              {cancelLabel}
            </Button>
            <Button variant={danger ? "danger" : "default"} onPress={onConfirm}>
              {confirm}
            </Button>
          </View>
        </View>
      </SafeAreaView>
      <Toasts colors={colors} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: space.lg,
    backgroundColor: `rgba(0, 0, 0, ${opacity.backdrop})`,
  },
  dialog: {
    flexShrink: 1,
    width: "100%",
    maxWidth: size.dialog,
    padding: space.lg,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    columnGap: space.lg,
    marginTop: space.lg,
  },
});
