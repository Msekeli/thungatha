import { Building2, ExternalLink } from "lucide-react";
import { NativeSelect } from "@/components/ui/native-select";
import { ApplicationStatusBadge } from "./application-status-badge";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";
import { allowedApplicationTransitions } from "../server/application-lifecycle";

type Props = {
  application: ApplicationRecord;
  onStatusChange: (status: ApplicationStatus) => void;
};

export function ApplicationDetailsSummary({ application, onStatusChange }: Props) {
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
