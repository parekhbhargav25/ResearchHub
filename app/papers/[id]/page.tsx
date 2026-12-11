import { Suspense } from "react";
import AppLayout from "@/components/layout/app-layout";
import PaperReaderClient from "@/components/papers/paper-reader-client";

async function PaperReaderContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PaperReaderClient id={id} />;
}

export default function PaperReaderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AppLayout>
      <Suspense
        fallback={
          <div className="p-8 text-sm text-muted-foreground">
            Loading paper...
          </div>
        }
      >
        <PaperReaderContent params={params} />
      </Suspense>
    </AppLayout>
  );
}
