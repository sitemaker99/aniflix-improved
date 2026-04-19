"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CommandMenu } from "@/components/blocks/command-menu";
import { Sidebar } from "@/components/blocks/sidebar";
import { GitHubIcon, SearchIcon } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/kbd";
import { orpcClient } from "@/lib/orpc/client";

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function Navbar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);
  const router = useRouter();

  const openSearch = () => {
    const event = new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true });
    document.dispatchEvent(event);
  };

  const goRandom = async () => {
    setRandomLoading(true);
    try {
      const result = await orpcClient.anime.getAZList({ letter: "all", page: 1 });
      const animes = (result?.animes ?? []).filter((a) => a.id !== null);
      if (animes.length > 0) {
        const pick = animes[Math.floor(Math.random() * animes.length)];
        router.push(`/anime/${pick.id}`);
      }
    } catch {
      router.push("/browse");
    } finally {
      setRandomLoading(false);
    }
  };

  return (
    <>
      <CommandMenu />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-foreground/5 transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Open menu"
              >
                <MenuIcon className="w-5 h-5" />
              </button>

              <Link href="/" className="font-heading text-xl text-foreground">
                ani<span className="text-cyan">flix</span>
              </Link>

              <div className="hidden md:flex items-center gap-6">
                <Link href="/home" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Home</Link>
                <Link href="/browse" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Browse</Link>
                <Link href="/schedule" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Schedule</Link>
                <Link href="/az-list" className="text-sm text-muted-foreground hover:text-foreground transition-colors">A–Z</Link>
                <Link href="/history" className="text-sm text-muted-foreground hover:text-foreground transition-colors">History</Link>
                <button
                  onClick={goRandom}
                  disabled={randomLoading}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  {randomLoading ? (
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <polyline strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} points="16 3 21 3 21 8" />
                      <line x1="4" y1="20" x2="21" y2="3" strokeWidth={1.5} strokeLinecap="round" />
                      <polyline strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} points="21 16 21 21 16 21" />
                      <line x1="15" y1="15" x2="21" y2="21" strokeWidth={1.5} strokeLinecap="round" />
                    </svg>
                  )}
                  Random
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={openSearch}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-foreground/5 hover:bg-foreground/10 border border-border text-sm text-muted-foreground transition-colors"
              >
                <SearchIcon className="w-4 h-4" />
                <span>Search...</span>
                <Kbd className="ml-2">⌘K</Kbd>
              </button>

              <button
                onClick={openSearch}
                className="sm:hidden p-2 rounded-lg hover:bg-foreground/5 transition-colors"
                aria-label="Search"
              >
                <SearchIcon className="w-5 h-5 text-muted-foreground" />
              </button>

              <a
                href="https://github.com/noelrohi/aniflix"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg hover:bg-foreground/5 transition-colors"
                aria-label="GitHub"
              >
                <GitHubIcon className="w-5 h-5 text-muted-foreground" />
              </a>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
