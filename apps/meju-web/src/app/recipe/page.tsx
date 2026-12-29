"use client";

import NextLink from "next/link";
import { matchingRecipes } from "@meju/i18n";
import { useLocale } from "../LocaleProvider";
import { useEffect, useState } from "react";
import { searchRecipes } from "./search";
import { rankByPantry } from "./can-make";
import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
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
import { RecipeAccess } from "./RecipeAccess";
import { RecipeDate } from "./RecipeDate";
import styles from "./page.module.css";

function RecipeList() {
  const { locale, m } = useLocale();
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
  const matches = !canMake
    ? searchRecipes(results, search)
    : loading || !pantry
      ? []
      : rankByPantry(
          results,
          pantry.map(({ name }) => name),
        );

  return (
    <Screen title={m.recipes} hideTitle>
      <div className={styles.filters}>
        <div className={canMake ? `${styles.search} ${styles.hidden}` : styles.search}>
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className={styles.icon}
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <TextField
            label={m.searchRecipes}
            placeholder={m.searchPlaceholder}
            plain
            size="lg"
            value={search}
            onChange={setSearch}
            style={{ flex: 1, minWidth: 0 }}
          />
        </div>
        <Stack direction="row" gap="lg" style={{ maxWidth: "100%" }}>
          <Toggle on={canMake} onChange={setCanMake}>
            {m.canMake}
          </Toggle>
          {tags && tags.length > 0 && (
            <div className={canMake ? styles.hidden : undefined}>
              <Select
                label={m.filterByTag}
                plain
                value={tag}
                onChange={setSelectedTag}
                options={[
                  { value: "", label: m.allTags },
                  ...tags.map((name) => ({ value: name, label: name })),
                ]}
              />
            </div>
          )}
        </Stack>
      </div>
      <div>
        {/* Always there, because screen readers only announce changes in what they already know. */}
        <output aria-live="polite" className={styles.status}>
          {loading
            ? canMake
              ? m.checkingPantry
              : searching
                ? m.searchingRecipes
                : m.loadingRecipes
            : filtering && !pantryEmpty
              ? matchingRecipes(locale, matches.length)
              : null}
        </output>
        {pantryEmpty && (
          <EmptyState
            title={m.canMakeEmptyPantry}
            action={
              <Link href="/pantry" link={NextLink}>
                {m.addPantryItems}
              </Link>
            }
          />
        )}
        {canMake && !pantryEmpty && !loading && matches.length === 0 && (
          <EmptyState title={m.noCanMake} />
        )}
        {searching && !loading && matches.length === 0 && <EmptyState title={m.noMatches} />}
        {!filtering && !loading && results.length === 0 && tag && (
          <EmptyState title={m.noTaggedRecipes} />
        )}
        {!filtering && !loading && results.length === 0 && !tag && (
          <EmptyState
            title={m.noRecipes}
            action={
              <Link href="/recipe/create" link={NextLink}>
                {m.createFirst}
              </Link>
            }
          />
        )}
        <List plain>
          {matches.map(({ _id: id, _creationTime: createdAt, name }) => (
            <ListItem key={id} title={name} href={`/recipe/${id}`} link={NextLink}>
              <RecipeDate timestamp={createdAt} />
            </ListItem>
          ))}
        </List>
      </div>
      {!filtering && (status === "CanLoadMore" || status === "LoadingMore") && (
        <Button onPress={() => loadMore(30)} loading={status === "LoadingMore"}>
          {status === "LoadingMore" ? m.loading : m.loadMore}
        </Button>
      )}
    </Screen>
  );
}

export default function RecipesPage() {
  const { m } = useLocale();
  return (
    <RecipeAccess title={m.recipes}>
      <RecipeList />
    </RecipeAccess>
  );
}
