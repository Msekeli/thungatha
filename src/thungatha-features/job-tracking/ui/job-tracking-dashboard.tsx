"use client";

import { useState } from "react";
import { RecordApplicationDialog } from "./record-application-dialog";
import { ApplicationOverview } from "./application-overview";
import { ApplicationsPanel } from "./applications-panel";
import { ApplicationDetailsModal } from "./application-details-modal";
import { useJobTracking } from "../hooks/use-job-tracking";
import { JobTrackingHeader } from "./job-tracking-header";

export function JobTrackingDashboard() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "applications">("overview");
  const tracking = useJobTracking();
  const selected = tracking.selectedApplication;

  return (
    <div className="th-job-tracking-page flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1440px] flex-1 flex-col gap-3 px-1 pb-3">
        <JobTrackingHeader activeTab={activeTab} setActiveTab={setActiveTab}
          applicationCount={tracking.applications.length} onRecord={() => setDialogOpen(true)} />
        {tracking.loading && <p className="px-3 py-2 text-sm text-muted-foreground">Loading your applications…</p>}
        {tracking.error && <p role="alert" className="px-3 py-2 text-sm text-destructive">{tracking.error}</p>}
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
          Application records are saved to your account.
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
          onStatusCorrection={(status, reason) => tracking.correctStatus(selected.id, status, reason)}
          onNextActionChange={(action, date) => tracking.updateNextAction(selected.id, action, date)}
          onNotesSave={(notes) => tracking.updateNotes(selected.id, notes)}
        />
      )}
    </div>
  );
}
