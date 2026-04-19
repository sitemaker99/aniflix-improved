"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { AnimeCard } from "@/components/blocks/anime-card";
import { Spinner } from "@/components/ui/spinner";
import { orpc } from "@/lib/query/orpc";

function filterValidAnime<
  T extends { id: string | null; name: string | null; poster: string | null },
>(items: T[]): (T & { id: string; name: string; poster: string })[] {
  return items.filter(
    (item): item is T & { id: string; name: string; poster: string } =>
      item.id !== null && item.name !== null && item.poster !== null,
  );
}

export function GenreContent({ genre }: { genre: string }) {

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery(
      orpc.anime.getGenreAnime.infiniteOptions({
        input: (pageParam: number) => ({
          genre: genre,
          page: pageParam,
        }),
        getNextPageParam: (lastPage) =>
          lastPage.hasNextPage ? lastPage.currentPage + 1 : undefined,
        initialPageParam: 1,
      }),
    );

  const animes =
    data?.pages.flatMap((page) =>
      filterValidAnime(page.animes ?? []),
    ) ?? [];

  const totalPages = data?.pages[0]?.totalPages ?? 0;

  return (
    <>
      {/* Hero */}
      <section className="pt-24 pb-8 px-4 border-b border-border">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs text-muted-foreground/50 uppercase tracking-widest mb-2">Genre</p>
          <h1 className="font-heading text-4xl md:text-5xl text-foreground mb-2">{genre}</h1>
          {totalPages > 0 && (
            <p className="text-sm text-muted-foreground">{totalPages} page{totalPages !== 1 ? "s" : ""}</p>
          )}
        </div>
      </section>

      {/* Grid */}
      <main className="py-8 px-4">
        <div className="mx-auto max-w-7xl">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Spinner className="size-8 text-muted-foreground" />
            </div>
          ) : animes.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">No anime found for this genre.</div>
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
                      <>
                        <Spinner className="size-4" />
                        Loading...
                      </>
                    ) : (
                      "Load More"
                    )}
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
