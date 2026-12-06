"use client";

import Link from "next/link";
import { matchingRecipes } from "@meju/i18n";
import { useLocale } from "../LocaleProvider";
import { useEffect, useState } from "react";
import { searchRecipes } from "./search";
import { usePaginatedQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button, ChronologicalList, ReadingPage } from "@meju/ui";
import { RecipeAccess } from "./RecipeAccess";
import { RecipeDate } from "./RecipeDate";

function RecipeList() {
  const { locale, m } = useLocale();
  const [search, setSearch] = useState("");
  const searching = search.trim() !== "";
  const { results, status, loadMore } = usePaginatedQuery(
    api.recipes.listMine,
    {},
    { initialNumItems: 30 },
  );

  useEffect(() => {
    if (searching && status === "CanLoadMore") loadMore(30);
  }, [searching, status, loadMore]);

  const matches = searchRecipes(results, search);
  const loading = status === "LoadingFirstPage" || (searching && status !== "Exhausted");

  return (
    <>
      <label htmlFor="recipe-search" className="sr-only">
        {m.searchRecipes}
      </label>
      <div className="mb-6 flex items-center gap-3">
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
      <output aria-live="polite">
        {loading
          ? searching
            ? m.searchingRecipes
            : m.loadingRecipes
          : searching
            ? matchingRecipes(locale, matches.length)
            : null}
      </output>
      {searching && !loading && matches.length === 0 && (
        <p>{m.noMatches}</p>
      )}
      {!searching && !loading && results.length === 0 && (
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
      {!searching && (status === "CanLoadMore" || status === "LoadingMore") && (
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
