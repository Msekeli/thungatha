import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function JobTrackingHeader({
  activeTab,
  setActiveTab,
  applicationCount,
  onRecord,
}: {
  activeTab: "overview" | "applications";
  setActiveTab: (tab: "overview" | "applications") => void;
  applicationCount: number;
  onRecord: () => void;
}) {
  return (
<header className="flex shrink-0 flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
  <div
    role="tablist"
    aria-label="Job Tracking views"
    className="inline-flex w-full rounded-lg border border-border bg-muted/40 p-1 sm:w-auto"
  >
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "overview"}
      onClick={() => setActiveTab("overview")}
      className={
        "min-h-11 flex-1 rounded-md px-4 text-sm font-medium sm:min-h-9 sm:flex-none " +
        (activeTab === "overview"
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground")
      }
    >
      Overview
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "applications"}
      onClick={() => setActiveTab("applications")}
      className={
        "min-h-11 flex-1 rounded-md px-4 text-sm font-medium sm:min-h-9 sm:flex-none " +
        (activeTab === "applications"
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground")
      }
    >
      Applications{" "}
      <span className="ml-1 text-xs text-muted-foreground">
        ({applicationCount})
      </span>
    </button>
  </div>
  <Button onClick={() => onRecord()} className="min-h-11 w-full sm:w-auto">
    <Plus data-icon="inline-start" />
    Record an application
  </Button>
</header>
  );
}
