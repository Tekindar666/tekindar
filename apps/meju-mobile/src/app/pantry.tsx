import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { FlatList, StyleSheet, TextInput, View } from "react-native";
import { AppButton, AppText } from "../components/app-ui";
import { RequireAccount } from "../components/require-account";
import { useAppLocale } from "../locale-context";
import { layoutStyles, tokens } from "../theme";

export default function PantryPage() {
  return (
    <RequireAccount>
      <PantryList />
    </RequireAccount>
  );
}

function PantryList() {
  const { m } = useAppLocale();
  const items = useQuery(api.pantry.listMine);
  const addItem = useMutation(api.pantry.add);
  const removeItem = useMutation(api.pantry.remove);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  async function handleAdd() {
    const name = draft.trim();
    if (!name) return;
    setError("");
    setDraft("");
    try {
      await addItem({ name });
    } catch {
      setDraft(name);
      setError(m.pantryAddError);
    }
  }

  async function handleRemove(itemId: Id<"pantryItems">) {
    setError("");
    try {
      await removeItem({ itemId });
    } catch {
      setError(m.pantryRemoveError);
    }
  }

  return (
    <FlatList
      style={layoutStyles.screen}
      contentContainerStyle={layoutStyles.content}
      keyboardShouldPersistTaps="handled"
      data={items ?? []}
      keyExtractor={({ _id }) => _id}
      ListHeaderComponent={
        <View style={layoutStyles.field}>
          <TextInput
            accessibilityLabel={m.pantryItemName}
            placeholder={m.pantryPlaceholder}
            placeholderTextColor={tokens.color.muted}
            selectionColor={tokens.color.muted}
            keyboardAppearance="dark"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            submitBehavior="submit"
            style={layoutStyles.input}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => void handleAdd()}
          />
          {error ? (
            <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          ) : null}
        </View>
      }
      renderItem={({ item: { _id: id, name } }) => (
        <View style={styles.row}>
          <AppText style={styles.name}>{name}</AppText>
          <AppButton
            title={m.removePantryItem}
            accessibilityLabel={`${m.removePantryItem} ${name}`}
            onPress={() => void handleRemove(id)}
          />
        </View>
      )}
      ListEmptyComponent={
        items === undefined ? (
          <AppText variant="muted">{m.loadingPantry}</AppText>
        ) : (
          <AppText>{m.pantryEmpty}</AppText>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacing[4],
  },
  name: { flex: 1 },
});
