import { api } from "@convex/_generated/api";
import { formatRecipeDate, matchingRecipes } from "@meju/i18n";
import { searchRecipes } from "@recipe/search";
import { usePaginatedQuery, useQuery } from "convex/react";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, TextInput, View } from "react-native";
import { AppButton, AppText } from "../../components/app-ui";
import { TagFilter } from "../../components/tag-filter";
import { useRecipeLocale } from "../../recipe-context";
import { layoutStyles, tokens } from "../../theme";

export default function RecipeList() {
  const { locale, m } = useRecipeLocale();
  const [search, setSearch] = useState("");
  const searching = search.trim() !== "";
  const tags = useQuery(api.tags.listMine);
  const [selectedTag, setSelectedTag] = useState("");
  const tag = selectedTag && tags?.includes(selectedTag) ? selectedTag : "";
  const allRecipes = usePaginatedQuery(api.recipes.listMine, tag ? "skip" : {}, {
    initialNumItems: 30,
  });
  const taggedRecipes = usePaginatedQuery(api.recipes.listByTag, tag ? { tag } : "skip", {
    initialNumItems: 30,
  });
  const { results, status, loadMore } = tag ? taggedRecipes : allRecipes;
  useEffect(() => {
    if (searching && status === "CanLoadMore") loadMore(30);
  }, [searching, status, loadMore]);

  const matches = useMemo(() => searchRecipes(results, search), [results, search]);
  const loading = status === "LoadingFirstPage" || (searching && status !== "Exhausted");
  return (
    <FlatList
      style={layoutStyles.screen}
      contentContainerStyle={layoutStyles.content}
      keyboardShouldPersistTaps="handled"
      data={matches}
      keyExtractor={({ _id }, index) => `${_id}-${index}`}
      ListHeaderComponent={
        <View style={layoutStyles.field}>
          <TextInput
            accessibilityLabel={m.searchRecipes}
            placeholder={m.searchPlaceholder}
            placeholderTextColor={tokens.color.muted}
            style={layoutStyles.input}
            value={search}
            onChangeText={setSearch}
          />
          {tags && tags.length > 0 && (
            <TagFilter tags={tags} value={tag} onChange={setSelectedTag} />
          )}
          {loading || searching ? (
            <AppText accessibilityLiveRegion="polite" variant="muted">
              {loading
                ? searching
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
        loading ? undefined : searching ? (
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
        !searching && (status === "CanLoadMore" || status === "LoadingMore") ? (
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
