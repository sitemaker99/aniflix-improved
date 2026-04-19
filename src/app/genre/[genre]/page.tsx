import { Suspense } from "react";
import { Navbar } from "@/components/blocks/navbar";
import { Footer } from "@/components/blocks/footer";
import { Spinner } from "@/components/ui/spinner";
import { GenreContent } from "./genre-content";

interface PageProps {
  params: Promise<{ genre: string }>;
}

function GenreLoading() {
  return (
    <div className="flex items-center justify-center py-20">
      <Spinner className="size-8 text-muted-foreground" />
    </div>
  );
}

export default async function GenrePage({ params }: PageProps) {
  const { genre } = await params;
  const decodedGenre = decodeURIComponent(genre);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Suspense fallback={<GenreLoading />}>
        <GenreContent genre={decodedGenre} />
      </Suspense>
      <Footer />
    </div>
  );
}
