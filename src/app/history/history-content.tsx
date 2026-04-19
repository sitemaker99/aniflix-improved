"use client";

import Image from "next/image";
import Link from "next/link";
import { useWatchProgress } from "@/hooks/use-watch-progress";
import { toast } from "sonner";

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function HistoryContent() {
  const { getAllRecentlyWatched, clearProgress } = useWatchProgress();
  const history = getAllRecentlyWatched(100);

  const handleClearAll = () => {
    if (confirm("Clear all watch history?")) {
      history.forEach((item) => clearProgress(item.animeId, item.episodeNumber));
      toast("Watch history cleared");
    }
  };

  return (
    <main className="pt-20 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs text-muted-foreground/50 uppercase tracking-widest mb-2">Your Activity</p>
              <h1 className="font-heading text-3xl md:text-4xl text-foreground">Watch History</h1>
              {history.length > 0 && (
                <p className="text-sm text-muted-foreground mt-1">{history.length} episode{history.length !== 1 ? "s" : ""} watched</p>
              )}
            </div>
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs text-muted-foreground/50 hover:text-red-400 transition-colors flex items-center gap-1.5 pb-1"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear all
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-foreground/5 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-muted-foreground/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-lg font-medium text-foreground mb-2">No history yet</h2>
              <p className="text-muted-foreground mb-6 max-w-sm text-sm">
                Start watching anime and your history will appear here
              </p>
              <Link
                href="/home"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors"
              >
                Browse Anime
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {history.map((item) => {
                const progress = item.duration > 0 ? (item.currentTime / item.duration) * 100 : 0;
                return (
                  <Link
                    key={`${item.animeId}:${item.episodeNumber}`}
                    href={`/watch/${item.animeId}/${item.episodeNumber}`}
                    className="group flex gap-4 p-3 rounded-xl bg-foreground/[0.02] border border-border hover:border-foreground/20 hover:bg-foreground/[0.04] transition-all"
                  >
                    {/* Poster */}
                    <div className="relative w-16 shrink-0 aspect-[3/4] rounded-lg overflow-hidden bg-foreground/5">
                      {item.poster ? (
                        <Image src={item.poster} alt={item.name ?? "Anime"} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg className="w-6 h-6 text-muted-foreground/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5} />
                          </svg>
                        </div>
                      )}
                      {/* Play overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <p className="text-sm font-medium text-foreground line-clamp-2 leading-snug group-hover:text-foreground/80 transition-colors">
                          {item.name ?? "Unknown Anime"}
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-1">Episode {item.episodeNumber}</p>
                      </div>
                      <div>
                        {/* Progress bar */}
                        <div className="h-0.5 bg-foreground/10 rounded-full mt-2 mb-1.5">
                          <div
                            className="h-full bg-cyan rounded-full transition-all"
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground/40">
                            {formatTime(item.currentTime)} / {formatTime(item.duration)}
                          </span>
                          <span className="text-[10px] text-muted-foreground/30">
                            {formatDate(item.updatedAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
  );
}
