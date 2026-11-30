"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RecordApplicationDialog } from "./record-application-dialog";
import { ApplicationOverview } from "./application-overview";
import { ApplicationsPanel } from "./applications-panel";
import { ApplicationDetailsModal } from "./application-details-modal";
import { useJobTracking } from "../hooks/use-job-tracking";

export function JobTrackingDashboard() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "applications">("overview");
  const tracking = useJobTracking();
  const selected = tracking.selectedApplication;

  return (
    <div className="th-job-tracking-page flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1440px] flex-1 flex-col gap-3 px-1 pb-3">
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
                ({tracking.applications.length})
              </span>
            </button>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="w-full sm:w-auto">
            <Plus data-icon="inline-start" />
            Record an application
          </Button>
        </header>
        {activeTab === "overview" && (
          <ApplicationOverview
            applications={tracking.applications}
            countFor={tracking.countFor}
            onFilter={(status) => {
              tracking.setSelectedFilter(status);
              setActiveTab("applications");
            }}
            onOpen={tracking.setSelectedApplication}
          />
        )}
        {activeTab === "applications" && (
          <ApplicationsPanel
            applications={tracking.applications}
            filtered={tracking.filteredApplications}
            selectedFilter={tracking.selectedFilter}
            onFilter={tracking.setSelectedFilter}
            query={tracking.query}
            onQuery={tracking.setQuery}
            onOpen={tracking.setSelectedApplication}
            onRecord={() => setDialogOpen(true)}
          />
        )}
        <p className="shrink-0 pt-1 text-right text-[11px] text-muted-foreground">
          Preview only · Records reset when this page session ends.
        </p>
      </div>
      <RecordApplicationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={tracking.addApplication}
      />
      {selected && (
        <ApplicationDetailsModal
          application={selected}
          onClose={() => tracking.setSelectedApplication(null)}
          onStatusChange={(status) => tracking.updateStatus(selected.id, status)}
          onNextActionChange={(action, date) =>
            tracking.updateNextAction(selected.id, action, date)
          }
        />
      )}
    </div>
  );
}
