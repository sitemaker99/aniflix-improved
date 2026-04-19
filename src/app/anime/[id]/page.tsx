"use client";

import { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/blocks/navbar";
import { Footer } from "@/components/blocks/footer";
import { orpc } from "@/lib/query/orpc";
import { Spinner } from "@/components/ui/spinner";
import { useSavedSeries } from "@/hooks/use-saved-series";
import { useWatchProgress } from "@/hooks/use-watch-progress";
import { toast } from "sonner";

interface PageProps {
  params: Promise<{ id: string }>;
}

function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch { /* dismissed */ }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-foreground/10 text-sm font-medium hover:bg-foreground/20 transition-colors"
      title="Share"
    >
      {copied ? (
        <>
          <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-green-400 text-xs">Copied!</span>
        </>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
      )}
    </button>
  );
}

function EpisodeListSection({ animeId, lastWatchedEp }: { animeId: string; lastWatchedEp: number | null }) {
  const [search, setSearch] = useState("");
  const { data: episodesData, isLoading } = useQuery(
    orpc.anime.getEpisodes.queryOptions({ input: { id: animeId } }),
  );

  const episodes = episodesData?.episodes ?? [];
  const filtered = search
    ? episodes.filter(
        (ep) =>
          ep.number.toString().includes(search) ||
          ep.title?.toLowerCase().includes(search.toLowerCase())
      )
    : episodes;

  const totalEps = episodes.length;

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-4 text-muted-foreground text-sm">
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        Loading episodes...
      </div>
    );
  }

  if (episodes.length === 0) return null;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Episodes <span className="text-foreground/40 ml-1">({totalEps})</span>
        </h2>
        {totalEps > 10 && (
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search episodes..."
            className="text-xs bg-foreground/5 border border-border rounded-lg px-3 py-1.5 text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-cyan/40 w-40"
          />
        )}
      </div>
      <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
        {filtered.map((ep) => {
          const isActive = ep.number === lastWatchedEp;
          return (
            <Link
              key={ep.episodeId}
              href={`/watch/${animeId}/${ep.number}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                isActive
                  ? "bg-cyan/10 border border-cyan/20"
                  : "hover:bg-foreground/5 border border-transparent"
              }`}
            >
              <span className={`text-xs font-bold w-8 shrink-0 ${isActive ? "text-cyan" : "text-muted-foreground/40"}`}>
                {ep.number}
              </span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm truncate ${isActive ? "text-cyan" : "text-muted-foreground group-hover:text-foreground"} transition-colors`}>
                  {ep.title || `Episode ${ep.number}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {ep.isFiller && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-400 font-medium">FILLER</span>
                )}
                {isActive && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan/20 text-cyan font-medium">WATCHING</span>
                )}
                <svg className="w-4 h-4 text-muted-foreground/20 group-hover:text-muted-foreground/60 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-center py-6 text-muted-foreground/40 text-sm">No episodes match your search.</p>
        )}
      </div>
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: oklch(0.98 0 0 / 10%); border-radius: 2px; }
      `}</style>
    </div>
  );
}

export default function AnimeDetailPage({ params }: PageProps) {
  const { id } = use(params);

  const {
    data: animeData,
    isLoading: infoLoading,
    error,
  } = useQuery(orpc.anime.getAboutInfo.queryOptions({ input: { id } }));

  const { isSaved, toggleSave } = useSavedSeries();
  const { getLastWatchedEpisode } = useWatchProgress();
  const lastWatched = getLastWatchedEpisode(id);

  if (error) {
    notFound();
  }

  const anime = animeData?.anime;
  const relatedAnime = animeData?.relatedAnimes ?? [];
  const recommendedAnime = animeData?.recommendedAnimes ?? [];

  if (infoLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-[60vh]">
          <Spinner className="size-8 text-muted-foreground" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!anime) {
    notFound();
  }

  const info = anime.info;
  const moreInfo = anime.moreInfo;

  if (!info.poster || !info.name) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-14">
        <div className="relative h-[50vh] overflow-hidden">
          <Image
            src={info.poster}
            alt={info.name}
            fill
            className="object-cover blur-sm scale-105"
            priority
          />
          <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent" />
        </div>

        {/* Info */}
        <div className="relative -mt-32 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Cover */}
            <div className="relative w-40 md:w-52 aspect-3/4 rounded-lg overflow-hidden shadow-xl shrink-0">
              <Image
                src={info.poster}
                alt={info.name}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Details */}
            <div className="flex-1 pt-4 md:pt-20">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                {moreInfo.type || info.stats?.type} · {moreInfo.status} ·{" "}
                {typeof moreInfo.aired === "string"
                  ? moreInfo.aired.split(" to ")[0]
                  : moreInfo.aired?.[0]}
              </p>

              <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl text-foreground mb-2">
                {info.name}
              </h1>

              {moreInfo.japanese && (
                <p className="text-sm text-muted-foreground/60 mb-4">
                  {moreInfo.japanese}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                {info.stats?.episodes?.sub && (
                  <span>{info.stats.episodes.sub} episodes (Sub)</span>
                )}
                {info.stats?.episodes?.dub && (
                  <span>{info.stats.episodes.dub} episodes (Dub)</span>
                )}
                {moreInfo.duration && <span>{moreInfo.duration}</span>}
                {moreInfo.studios && <span>{moreInfo.studios}</span>}
                {info.stats?.rating && (
                  <span className="text-yellow-500">{info.stats.rating}</span>
                )}
              </div>

              <div className="flex items-center gap-3 mb-6">
                <Link
                  href={`/watch/${id}/${lastWatched?.episodeNumber ?? 1}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {lastWatched
                    ? `Continue EP ${lastWatched.episodeNumber}`
                    : "Watch"}
                </Link>
                <button
                  onClick={() => {
                    const wasSaved = toggleSave({
                      id,
                      name: info.name!,
                      poster: info.poster!,
                    });
                    toast(wasSaved ? "Added to saved" : "Removed from saved");
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground/10 text-sm font-medium hover:bg-foreground/20 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill={isSaved(id) ? "currentColor" : "none"}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                    />
                  </svg>
                  {isSaved(id) ? "Saved" : "Save"}
                </button>
                <ShareButton title={info.name!} />
              </div>

              {Array.isArray(moreInfo.genres) && (
                <div className="flex flex-wrap gap-2">
                  {moreInfo.genres.map((genre) => (
                    <Link
                      key={genre}
                      href={`/genre/${encodeURIComponent(genre)}`}
                      className="px-3 py-1 rounded-full bg-foreground/5 text-xs text-muted-foreground hover:bg-cyan/10 hover:text-cyan transition-colors"
                    >
                      {genre}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Synopsis & Episodes */}
      <section className="py-10 px-4">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Synopsis */}
              <div>
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Synopsis
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {info.description || "No description available."}
                </p>
              </div>

              {/* Episode List */}
              <EpisodeListSection
                animeId={id}
                lastWatchedEp={lastWatched?.episodeNumber ?? null}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-foreground/[0.02] rounded-xl p-5 border border-border">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Information
                </h3>
                <dl className="space-y-3 text-sm">
                  {moreInfo.type && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">Type</dt>
                      <dd>{moreInfo.type}</dd>
                    </div>
                  )}
                  {info.stats?.episodes && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">Episodes</dt>
                      <dd>
                        {info.stats.episodes.sub ||
                          info.stats.episodes.dub ||
                          "?"}
                      </dd>
                    </div>
                  )}
                  {moreInfo.status && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">Status</dt>
                      <dd>{moreInfo.status}</dd>
                    </div>
                  )}
                  {moreInfo.aired && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">Aired</dt>
                      <dd className="text-right max-w-32 truncate">
                        {moreInfo.aired}
                      </dd>
                    </div>
                  )}
                  {moreInfo.duration && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">Duration</dt>
                      <dd>{moreInfo.duration}</dd>
                    </div>
                  )}
                  {moreInfo.studios && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">Studio</dt>
                      <dd>{moreInfo.studios}</dd>
                    </div>
                  )}
                  {moreInfo.malscore && (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground/60">MAL Score</dt>
                      <dd>{moreInfo.malscore}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {relatedAnime.length > 0 && (
        <section className="py-10 px-4 border-t border-border">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-6">
              Related Anime
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {relatedAnime
                .filter(
                  (
                    item,
                  ): item is typeof item & {
                    id: string;
                    poster: string;
                    name: string;
                  } =>
                    item.id !== null &&
                    item.poster !== null &&
                    item.name !== null,
                )
                .slice(0, 6)
                .map((item) => (
                  <Link
                    key={item.id}
                    href={`/anime/${item.id}`}
                    className="group block"
                  >
                    <div className="relative aspect-3/4 rounded-lg overflow-hidden bg-foreground/5">
                      <Image
                        src={item.poster}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-2 text-sm text-muted-foreground line-clamp-1 group-hover:text-foreground transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* Recommendations */}
      {recommendedAnime.length > 0 && (
        <section className="py-10 px-4 border-t border-border">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-6">
              You may also like
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {recommendedAnime
                .filter(
                  (
                    item,
                  ): item is typeof item & {
                    id: string;
                    poster: string;
                    name: string;
                  } =>
                    item.id !== null &&
                    item.poster !== null &&
                    item.name !== null,
                )
                .slice(0, 6)
                .map((item) => (
                  <Link
                    key={item.id}
                    href={`/anime/${item.id}`}
                    className="group block"
                  >
                    <div className="relative aspect-3/4 rounded-lg overflow-hidden bg-foreground/5">
                      <Image
                        src={item.poster}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-2 text-sm text-muted-foreground line-clamp-1 group-hover:text-foreground transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
