import { Suspense } from "react";
import { Navbar } from "@/components/blocks/navbar";
import { Footer } from "@/components/blocks/footer";
import { Spinner } from "@/components/ui/spinner";
import { AZListContent } from "./az-list-content";

function AZLoading() {
  return (
    <div className="flex items-center justify-center py-20">
      <Spinner className="size-8 text-muted-foreground" />
    </div>
  );
}

export default function AZListPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-24 pb-6 px-4 border-b border-border">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs text-muted-foreground/50 uppercase tracking-widest mb-2">Browse</p>
          <h1 className="font-heading text-4xl md:text-5xl text-foreground">A–Z List</h1>
        </div>
      </section>
      <Suspense fallback={<AZLoading />}>
        <AZListContent />
      </Suspense>
      <Footer />
    </div>
  );
}
