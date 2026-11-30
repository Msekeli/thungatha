"use client";

import { useState } from "react";
import { Building2, ExternalLink } from "lucide-react";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ApplicationStatusBadge } from "./application-status-badge";
import { applicationStatuses, type ApplicationRecord, type ApplicationStatus } from "../types/application";
import { allowedApplicationTransitions } from "../domain/application-lifecycle";

type Props = {
  application: ApplicationRecord;
  onStatusChange: (status: ApplicationStatus) => void;
  onStatusCorrection: (status: ApplicationStatus, reason: string) => void;
};

export function ApplicationDetailsSummary({ application, onStatusChange, onStatusCorrection }: Props) {
  const [correctionStatus, setCorrectionStatus] = useState<ApplicationStatus>(application.status);
  const [correctionReason, setCorrectionReason] = useState("");
  return (
    <section className="rounded-xl border border-border bg-muted/20 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{application.company}</span>
          </div>
          <ApplicationStatusBadge status={application.status} />
        </div>
        <div className="w-full sm:max-w-48">
          <label htmlFor="application-status" className="mb-1.5 block text-xs font-medium text-muted-foreground">Update application status</label>
          <NativeSelect id="application-status" value={application.status}
            onChange={(event) => onStatusChange(event.target.value as ApplicationStatus)}>
            {[application.status, ...allowedApplicationTransitions(application.status)].map((status) => <option key={status} value={status}>{status}</option>)}
          </NativeSelect>
        </div>
      </div>
      <details className="mt-4 border-t border-border pt-3">
        <summary className="cursor-pointer text-xs font-medium text-muted-foreground">Correct an inaccurate status</summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
          <NativeSelect value={correctionStatus} onChange={(event) => setCorrectionStatus(event.target.value as ApplicationStatus)}>
            {applicationStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </NativeSelect>
          <Input value={correctionReason} onChange={(event) => setCorrectionReason(event.target.value)} placeholder="Reason for correction" />
          <Button size="sm" className="min-h-11 sm:min-h-8" disabled={!correctionReason.trim() || correctionStatus === application.status} onClick={() => { onStatusCorrection(correctionStatus, correctionReason); setCorrectionReason(""); }}>Save correction</Button>
        </div>
      </details>
      <dl className="mt-4 grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
        <div><dt className="text-xs text-muted-foreground">Application date</dt><dd className="mt-1 text-sm font-medium">{application.applicationDate || "Not provided"}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Application source</dt><dd className="mt-1 text-sm font-medium">{application.source || "Not provided"}</dd></div>
      </dl>
      {application.url && <a href={application.url} target="_blank" rel="noreferrer"
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">
        Open application destination <ExternalLink aria-hidden="true" className="size-4" />
      </a>}
    </section>
  );
}
