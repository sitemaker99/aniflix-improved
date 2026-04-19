import { Suspense } from "react";
import { Navbar } from "@/components/blocks/navbar";
import { Footer } from "@/components/blocks/footer";
import { Spinner } from "@/components/ui/spinner";
import { HistoryContent } from "./history-content";

function HistoryLoading() {
  return (
    <div className="flex items-center justify-center py-20">
      <Spinner className="size-8 text-muted-foreground" />
    </div>
  );
}

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Suspense fallback={<HistoryLoading />}>
        <HistoryContent />
      </Suspense>
      <Footer />
    </div>
  );
}
