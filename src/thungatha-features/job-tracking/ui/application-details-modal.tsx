"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";
import { ApplicationDetailsSummary } from "./application-details-summary";
import { ApplicationNextAction } from "./application-next-action";
import { ApplicationHistory } from "./application-history";
import { ApplicationNotes } from "./application-notes";

type DetailTab = "overview" | "description" | "activity";

type Props = {
  application: ApplicationRecord;
  onClose: () => void;
  onStatusChange: (status: ApplicationStatus) => void;
  onStatusCorrection: (status: ApplicationStatus, reason: string) => void;
  onNextActionChange: (action: string, date: string) => void;
  onNotesSave: (notes: string) => void;
};

export function ApplicationDetailsModal({ application, onClose, onStatusChange, onStatusCorrection, onNextActionChange, onNotesSave }: Props) {
  const terminal = application.status === "Rejected" || application.status === "Withdrawn";
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const tabs: { id: DetailTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    ...(application.jobDescription ? [{ id: "description" as const, label: "Job description" }] : []),
    { id: "activity", label: "Activity & notes" },
  ];
  return (
    <Modal title={application.jobTitle} description={application.company} variant="detail" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1 border-b border-border pb-2" role="tablist" aria-label="Application details">
          {tabs.map((tab) => (
            <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${activeTab === tab.id ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && <div className="space-y-4">
          <ApplicationDetailsSummary application={application} onStatusChange={onStatusChange} onStatusCorrection={onStatusCorrection} />
          {terminal && <p className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
            The job-description snapshot is cleared when an application is Rejected or Withdrawn. Your application history and notes remain available.
          </p>}
          <ApplicationNextAction key={application.id} application={application} onSave={onNextActionChange} />
        </div>}

        {activeTab === "description" && application.jobDescription && <section className="space-y-2" aria-label="Saved job description">
          <p className="text-xs text-muted-foreground">Saved copy of the vacancy as it appeared when you recorded the application.</p>
          <div className="max-h-[calc(70dvh-12rem)] overflow-y-auto rounded-lg border border-border bg-muted/20 p-4">
            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{application.jobDescription}</p>
          </div>
        </section>}

        {activeTab === "activity" && <div className="space-y-5">
          <ApplicationHistory application={application} />
          <ApplicationNotes key={application.id} application={application} onSave={onNotesSave} />
        </div>}
      </div>
    </Modal>
  );
}
