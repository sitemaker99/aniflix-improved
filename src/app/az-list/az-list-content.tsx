"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { AnimeCard } from "@/components/blocks/anime-card";
import { Spinner } from "@/components/ui/spinner";
import { orpc } from "@/lib/query/orpc";

const letters = [
  "all", "#", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j",
  "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v",
  "w", "x", "y", "z",
] as const;

type AZLetter = "all" | "other" | "0-9" | "a" | "b" | "c" | "d" | "e" | "f" | "g" |
  "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" |
  "v" | "w" | "x" | "y" | "z";

const displayToApi: Record<string, AZLetter> = { "all": "all", "#": "0-9" };
letters.forEach((l) => {
  if (l !== "all" && l !== "#") displayToApi[l] = l as AZLetter;
});

function filterValidAnime<
  T extends { id: string | null; name: string | null; poster: string | null },
>(items: T[]): (T & { id: string; name: string; poster: string })[] {
  return items.filter(
    (item): item is T & { id: string; name: string; poster: string } =>
      item.id !== null && item.name !== null && item.poster !== null,
  );
}

export function AZListContent() {
  const [letter, setLetter] = useQueryState(
    "letter",
    parseAsStringLiteral(letters).withDefault("all"),
  );

  const apiLetter = displayToApi[letter] ?? "all";

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(
      orpc.anime.getAZList.infiniteOptions({
        input: (pageParam: number) => ({
          letter: apiLetter as AZLetter,
          page: pageParam,
        }),
        getNextPageParam: (lastPage) =>
          lastPage.hasNextPage ? lastPage.currentPage + 1 : undefined,
        initialPageParam: 1,
      }),
    );

  const animes = data?.pages.flatMap((page) => filterValidAnime(page.animes ?? [])) ?? [];

  return (
    <>
      <div className="sticky top-14 z-40 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex gap-1 py-3 overflow-x-auto scrollbar-hide">
            {letters.map((l) => (
              <button
                key={l}
                onClick={() => setLetter(l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition-all whitespace-nowrap min-w-[32px] ${
                  letter === l
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/8"
                }`}
              >
                {l === "all" ? "All" : l}
              </button>
            ))}
          </div>
        </div>
      </div>
      <main className="py-8 px-4">
        <div className="mx-auto max-w-7xl">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Spinner className="size-8 text-muted-foreground" />
            </div>
          ) : animes.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">No anime found.</div>
          ) : (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-3">
                {animes.map((anime) => (
                  <AnimeCard
                    key={anime.id}
                    id={anime.id}
                    name={anime.name}
                    poster={anime.poster}
                    type={"type" in anime ? (anime as { type?: string | null }).type : null}
                    sub={"episodes" in anime ? (anime as { episodes?: { sub: number | null } }).episodes?.sub : null}
                    dub={"episodes" in anime ? (anime as { episodes?: { dub: number | null } }).episodes?.dub : null}
                  />
                ))}
              </div>
              {hasNextPage && (
                <div className="flex justify-center mt-10">
                  <button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="px-6 py-2.5 rounded-lg bg-foreground/10 hover:bg-foreground/15 text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {isFetchingNextPage ? (
                      <><Spinner className="size-4" />Loading...</>
                    ) : "Load More"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
