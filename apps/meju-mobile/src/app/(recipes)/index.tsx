import { api } from "@convex/_generated/api";
import { formatRecipeDate, matchingRecipes } from "@meju/i18n";
import { rankByPantry } from "@recipe/can-make";
import { searchRecipes } from "@recipe/search";
import {
  Button,
  EmptyState,
  Link,
  List,
  ListItem,
  Screen,
  Select,
  Stack,
  TextField,
  Toggle,
} from "@tekindar/styles";
import { usePaginatedQuery, useQuery } from "convex/react";
import { Link as RouterLink } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import { Status } from "../../components/status";
import { useRecipeLocale } from "../../recipe-context";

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
    <Screen title={m.recipes} hideTitle>
      <Stack gap="sm">
        <View aria-hidden={canMake} style={canMake && styles.hidden}>
          <TextField
            label={m.searchRecipes}
            placeholder={m.searchPlaceholder}
            plain
            size="lg"
            verbatim
            disabled={canMake}
            value={search}
            onChange={setSearch}
          />
        </View>
        <Stack direction="row" gap="lg">
          <Toggle
            on={canMake}
            onChange={(on) => {
              if (on) Keyboard.dismiss();
              setCanMake(on);
            }}
          >
            {m.canMake}
          </Toggle>
          {tags && tags.length > 0 && (
            <View aria-hidden={canMake} style={[styles.tagFilter, canMake && styles.hidden]}>
              <Select
                label={m.filterByTag}
                plain
                disabled={canMake}
                value={tag}
                onChange={setSelectedTag}
                options={[
                  { value: "", label: m.allTags },
                  ...tags.map((name) => ({ value: name, label: name })),
                ]}
                cancelLabel={m.cancel}
              />
            </View>
          )}
        </Stack>
        {(loading || (filtering && !pantryEmpty)) && (
          <Status>
            {loading
              ? canMake
                ? m.checkingPantry
                : searching
                  ? m.searchingRecipes
                  : m.loadingRecipes
              : matchingRecipes(locale, matches.length)}
          </Status>
        )}
      </Stack>
      {matches.length > 0 ? (
        <List plain>
          {matches.map(({ _id: id, _creationTime: createdAt, name }, index) => (
            <ListItem
              // A recipe that has the same tag twice is in the list twice.
              key={`${id}-${index}`}
              title={name}
              detail={formatRecipeDate(locale, createdAt)}
              href={`/recipe/${id}`}
              link={RouterLink}
            />
          ))}
        </List>
      ) : loading ? null : pantryEmpty ? (
        <EmptyState
          title={m.canMakeEmptyPantry}
          action={
            <Link href="/pantry" link={RouterLink}>
              {m.addPantryItems}
            </Link>
          }
        />
      ) : canMake ? (
        <EmptyState title={m.noCanMake} />
      ) : searching ? (
        <EmptyState title={m.noMatches} />
      ) : tag ? (
        <EmptyState title={m.noTaggedRecipes} />
      ) : (
        <EmptyState
          title={m.noRecipes}
          action={
            <Link href="/create" link={RouterLink}>
              {m.createFirst}
            </Link>
          }
        />
      )}
      {!filtering && (status === "CanLoadMore" || status === "LoadingMore") && (
        <Button onPress={() => loadMore(30)} loading={status === "LoadingMore"}>
          {status === "LoadingMore" ? m.loading : m.loadMore}
        </Button>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Keeps its place, so the page doesn't move.
  hidden: { opacity: 0, pointerEvents: "none" },
  tagFilter: { flex: 1 },
});
