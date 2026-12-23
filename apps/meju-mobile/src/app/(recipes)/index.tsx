import { api } from "@convex/_generated/api";
import { formatRecipeDate, matchingRecipes } from "@meju/i18n";
import { rankByPantry } from "@recipe/can-make";
import { searchRecipes } from "@recipe/search";
import { usePaginatedQuery, useQuery } from "convex/react";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { FlatList, Keyboard, Pressable, StyleSheet, TextInput, View } from "react-native";
import { AppButton, AppText } from "../../components/app-ui";
import { TagFilter } from "../../components/tag-filter";
import { useRecipeLocale } from "../../recipe-context";
import { layoutStyles, tokens } from "../../theme";

export default function RecipeList() {
  const { locale, m } = useRecipeLocale();
  const [canMake, setCanMake] = useState(false);
  const [search, setSearch] = useState("");
  const searching = !canMake && search.trim() !== "";
  const tags = useQuery(api.tags.listMine);
  const [selectedTag, setSelectedTag] = useState("");
  const tag = !canMake && selectedTag && tags?.includes(selectedTag) ? selectedTag : "";
  const pantry = useQuery(api.pantry.listMine, canMake ? {} : "skip");
  const pantryEmpty = canMake && pantry?.length === 0;
  const loadAll = searching || (canMake && !pantryEmpty);
  const allRecipes = usePaginatedQuery(api.recipes.listMine, tag ? "skip" : {}, {
    initialNumItems: 30,
  });
  const taggedRecipes = usePaginatedQuery(api.recipes.listByTag, tag ? { tag } : "skip", {
    initialNumItems: 30,
  });
  const { results, status, loadMore } = tag ? taggedRecipes : allRecipes;
  useEffect(() => {
    if (loadAll && status === "CanLoadMore") loadMore(30);
  }, [loadAll, status, loadMore]);

  const loading =
    !pantryEmpty &&
    (status === "LoadingFirstPage" ||
      (loadAll && status !== "Exhausted") ||
      (canMake && pantry === undefined));
  const filtering = searching || canMake;
  const matches = useMemo(
    () =>
      !canMake
        ? searchRecipes(results, search)
        : loading || !pantry
          ? []
          : rankByPantry(
              results,
              pantry.map(({ name }) => name),
            ),
    [canMake, loading, pantry, results, search],
  );

  return (
    <FlatList
      style={layoutStyles.screen}
      contentContainerStyle={layoutStyles.content}
      keyboardShouldPersistTaps="handled"
      data={matches}
      keyExtractor={({ _id }, index) => `${_id}-${index}`}
      ListHeaderComponent={
        <View style={layoutStyles.field}>
          <View aria-hidden={canMake} style={canMake && styles.hidden}>
            <TextInput
              accessibilityLabel={m.searchRecipes}
              placeholder={m.searchPlaceholder}
              placeholderTextColor={tokens.color.muted}
              style={layoutStyles.input}
              editable={!canMake}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          <View style={styles.controls}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: canMake }}
              onPress={() => {
                if (!canMake) Keyboard.dismiss();
                setCanMake(!canMake);
              }}
              style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
            >
              <AppText style={canMake ? styles.toggleOn : styles.toggleOff}>{m.canMake}</AppText>
            </Pressable>
            {tags && tags.length > 0 && (
              <View aria-hidden={canMake} style={[styles.tagFilter, canMake && styles.hidden]}>
                <TagFilter tags={tags} value={tag} onChange={setSelectedTag} disabled={canMake} />
              </View>
            )}
          </View>
          {loading || (filtering && !pantryEmpty) ? (
            <AppText accessibilityLiveRegion="polite" variant="muted">
              {loading
                ? canMake
                  ? m.checkingPantry
                  : searching
                    ? m.searchingRecipes
                    : m.loadingRecipes
                : matchingRecipes(locale, matches.length)}
            </AppText>
          ) : null}
        </View>
      }
      renderItem={({ item: { _id: id, _creationTime: createdAt, name } }) => (
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push({ pathname: "/recipe/[id]", params: { id } })}
        >
          <AppText>{name}</AppText>
          <AppText variant="muted">{formatRecipeDate(locale, createdAt)}</AppText>
        </Pressable>
      )}
      ListEmptyComponent={
        loading ? undefined : pantryEmpty ? (
          <View>
            <AppText>{m.canMakeEmptyPantry}</AppText>
            <AppButton title={m.addPantryItems} onPress={() => router.navigate("/pantry")} />
          </View>
        ) : canMake ? (
          <AppText>{m.noCanMake}</AppText>
        ) : searching ? (
          <AppText>{m.noMatches}</AppText>
        ) : tag ? (
          <AppText>{m.noTaggedRecipes}</AppText>
        ) : (
          <View>
            <AppText>{m.noRecipes}</AppText>
            <AppButton title={m.createFirst} onPress={() => router.navigate("/create")} />
          </View>
        )
      }
      ListFooterComponent={
        !filtering && (status === "CanLoadMore" || status === "LoadingMore") ? (
          <AppButton
            title={status === "LoadingMore" ? m.loading : m.loadMore}
            disabled={status === "LoadingMore"}
            onPress={() => loadMore(30)}
          />
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  hidden: { opacity: 0, pointerEvents: "none" },
  controls: { flexDirection: "row", alignItems: "flex-start", gap: tokens.spacing[6] },
  toggle: { minHeight: 44, minWidth: 44, justifyContent: "center" },
  toggleOff: { color: tokens.color.muted },
  toggleOn: { color: tokens.color.foreground, textDecorationLine: "underline" },
  tagFilter: { flex: 1 },
  pressed: { opacity: 0.72 },
});
