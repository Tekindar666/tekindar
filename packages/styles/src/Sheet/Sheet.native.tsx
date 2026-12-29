import { useState } from "react";
import { ActionSheetIOS, Modal, Platform, StyleSheet, View } from "react-native";
import { Button } from "../Button/Button";
import { Screen } from "../Screen/Screen";
import { useTheme } from "../Theme/Theme";
import { Toggle } from "../Toggle/Toggle";

type SheetItem = {
  label: string;
  onPress: () => void;
  danger?: boolean;
  /** Only where one of the items is the current one. */
  selected?: boolean;
};

type Sheet = {
  title: string;
  items: readonly SheetItem[];
  cancelLabel?: string;
};

/**
 * Internal: the list that Select and Menu open. The action sheet on iOS, and a full-screen list on
 * Android, which has none. Render `list`, and call `open` to show it.
 */
export function useSheet({ title, items, cancelLabel = "Cancel" }: Sheet) {
  const { colors, scheme } = useTheme();
  const [isListOpen, setIsListOpen] = useState(false);

  function open() {
    if (Platform.OS !== "ios") return setIsListOpen(true);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        options: [...items.map((item) => item.label), cancelLabel],
        cancelButtonIndex: items.length,
        destructiveButtonIndex: items.flatMap((item, index) => (item.danger ? [index] : [])),
        tintColor: colors.foreground,
        userInterfaceStyle: scheme,
      },
      (index) => items[index]?.onPress(),
    );
  }

  function pick(item: SheetItem) {
    setIsListOpen(false);
    item.onPress();
  }

  const list = (
    <Modal visible={isListOpen} animationType="slide" onRequestClose={() => setIsListOpen(false)}>
      <View style={[styles.list, { backgroundColor: colors.background }]}>
        <Screen title={title}>
          {items.map((item) =>
            item.selected === undefined ? (
              <Button
                key={item.label}
                variant={item.danger ? "danger" : "default"}
                onPress={() => pick(item)}
              >
                {item.label}
              </Button>
            ) : (
              <Toggle key={item.label} on={item.selected} onChange={() => pick(item)}>
                {item.label}
              </Toggle>
            ),
          )}
        </Screen>
      </View>
    </Modal>
  );

  return { open, list };
}

const styles = StyleSheet.create({
  list: { flex: 1 },
});
