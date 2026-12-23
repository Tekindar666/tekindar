"use client";

import Link from "next/link";
import { matchingRecipes } from "@meju/i18n";
import { useLocale } from "../LocaleProvider";
import { useEffect, useState } from "react";
import { searchRecipes } from "./search";
import { rankByPantry } from "./can-make";
import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button, ChronologicalList, ReadingPage } from "@meju/ui";
import { RecipeAccess } from "./RecipeAccess";
import { RecipeDate } from "./RecipeDate";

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
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <div
          className={`flex min-w-0 flex-[1_1_16rem] items-center gap-3 ${canMake ? "invisible" : ""}`}
        >
          <label htmlFor="recipe-search" className="sr-only">
            {m.searchRecipes}
          </label>
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="shrink-0 opacity-50"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            id="recipe-search"
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={m.searchPlaceholder}
            className="ml-0 pl-0 min-h-11 min-w-0 w-full border-0 outline-none bg-transparent font-[inherit] text-xl text-[#dce1dc]"
          />
        </div>
        <div className="flex items-center gap-6">
          <label className="group relative flex min-h-11 cursor-pointer items-center">
            <input
              type="checkbox"
              checked={canMake}
              onChange={(event) => setCanMake(event.target.checked)}
              className="peer sr-only"
            />
            <span className="rounded-sm text-[#9aa89d] group-hover:underline peer-checked:text-[#dce1dc] peer-checked:underline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#dce1dc]">
              {m.canMake}
            </span>
          </label>
          {tags && tags.length > 0 && (
            <div className={canMake ? "invisible" : undefined}>
              <label htmlFor="recipe-tag" className="sr-only">
                {m.filterByTag}
              </label>
              <select
                id="recipe-tag"
                value={tag}
                onChange={(event) => setSelectedTag(event.target.value)}
                className="min-h-11 max-w-full cursor-pointer rounded-md border-0 bg-transparent font-[inherit] text-base text-[#dce1dc] [color-scheme:dark]"
              >
                <option value="">{m.allTags}</option>
                {tags.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
      <output aria-live="polite">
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
        <p>
          {m.canMakeEmptyPantry} <Link href="/pantry">{m.addPantryItems}</Link>
        </p>
      )}
      {canMake && !pantryEmpty && !loading && matches.length === 0 && <p>{m.noCanMake}</p>}
      {searching && !loading && matches.length === 0 && <p>{m.noMatches}</p>}
      {!filtering && !loading && results.length === 0 && tag && <p>{m.noTaggedRecipes}</p>}
      {!filtering && !loading && results.length === 0 && !tag && (
        <p>
          {m.noRecipes} <Link href="/recipe/create">{m.createFirst}</Link>
        </p>
      )}
      <ChronologicalList>
        {matches.map(({ _id: id, _creationTime: createdAt, name }) => (
          <li key={id}>
            <Link href={`/recipe/${id}`}>{name}</Link>
            <RecipeDate timestamp={createdAt} />
          </li>
        ))}
      </ChronologicalList>
      {!filtering && (status === "CanLoadMore" || status === "LoadingMore") && (
        <Button
          onClick={() => loadMore(30)}
          disabled={status === "LoadingMore"}
          style={{ marginTop: 24 }}
        >
          {status === "LoadingMore" ? m.loading : m.loadMore}
        </Button>
      )}
    </>
  );
}

export default function RecipesPage() {
  const { m } = useLocale();
  return (
    <ReadingPage aria-label={m.recipes}>
      <RecipeAccess>
        <RecipeList />
      </RecipeAccess>
    </ReadingPage>
  );
}
