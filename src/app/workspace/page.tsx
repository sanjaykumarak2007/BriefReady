import { Suspense } from "react";
import type { Metadata } from "next";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";
import { AnalysisLoadingSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Workspace — BriefReady",
  description:
    "Paste a client request, verify source-quoted requirements, edit the project brief, manage deliverables, and re-analyze client replies.",
};

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <AnalysisLoadingSkeleton />
        </div>
      }
    >
      <WorkspaceShell />
    </Suspense>
  );
}
