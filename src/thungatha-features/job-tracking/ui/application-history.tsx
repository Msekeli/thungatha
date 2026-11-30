import type { ApplicationRecord } from "../types/application";

export function ApplicationHistory({ application }: { application: ApplicationRecord }) {
  return (
    <section className="space-y-3" aria-labelledby="application-history-heading">
      <div className="flex items-center justify-between">
        <div>
          <h3 id="application-history-heading" className="text-sm font-semibold">Application timeline</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Recorded status changes for this application.</p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {application.statusHistory.length} {application.statusHistory.length === 1 ? "event" : "events"}
        </span>
      </div>
      {application.statusHistory.length ? <ol className="space-y-4 border-l border-border pl-4">
        {[...application.statusHistory].reverse().map((entry) => <li key={entry.id} className="relative">
          <span aria-hidden="true" className="absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-background bg-primary" />
          <p className="text-sm font-medium">{entry.eventType === "correction" ? "Status corrected: " + entry.toStatus : entry.fromStatus ? entry.fromStatus + " → " + entry.toStatus : "Application recorded"}</p>
          {entry.reason && <p className="mt-1 text-xs text-muted-foreground">Reason: {entry.reason}</p>}
          <p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.changedAt))}</p>
        </li>)}
      </ol> : <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">No status history has been recorded yet.</p>}
    </section>
  );
}
