import type { ApplicationRecord, ApplicationStatus } from "../types/application";

const stages: ApplicationStatus[] = [
  "Draft", "Submitted", "Under review", "Interview", "Offer", "Accepted", "Rejected", "Withdrawn",
];

function stageColor(status: ApplicationStatus) {
  const colors: Record<ApplicationStatus, string> = {
    Draft: "bg-primary/50", Submitted: "bg-sky-500", "Under review": "bg-amber-500",
    Interview: "bg-violet-500", Offer: "bg-emerald-500", Accepted: "bg-emerald-500",
    Rejected: "bg-rose-500", Withdrawn: "bg-muted-foreground/50",
  };
  return colors[status];
}

type Props = {
  applications: ApplicationRecord[];
  countFor: (status: ApplicationStatus) => number;
  onSelect: (status: ApplicationStatus) => void;
};

export function PipelineOverview({ applications, countFor, onSelect }: Props) {
  const active = applications.filter((item) =>
    ["Submitted", "Under review", "Interview", "Offer"].includes(item.status),
  ).length;
  return (
    <section className="shrink-0 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
      <header className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-card-foreground">Pipeline overview</h2>
          <p className="mt-1 text-xs text-muted-foreground">A breakdown of your recorded application stages.</p>
        </div>
        <span className="text-xs text-muted-foreground">{active} active {active === 1 ? "application" : "applications"}</span>
      </header>
      {applications.length ? (
        <>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted" aria-label="Application status distribution">
            {stages.map((status) => countFor(status) ? (
              <div key={status} title={status + ": " + countFor(status)}
                className={stageColor(status)} style={{ width: (countFor(status) / applications.length * 100) + "%" }} />
            ) : null)}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {stages.map((status) => (
              <button key={status} type="button" onClick={() => onSelect(status)}
                className="group flex min-w-0 items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={"Filter by " + status + ": " + countFor(status) + " applications"}>
                <span className={"size-2.5 shrink-0 rounded-full " + stageColor(status)} />
                <span className="min-w-0">
                  <span className="block truncate text-xs text-muted-foreground group-hover:text-foreground">{status}</span>
                  <span className="block text-sm font-semibold tabular-nums">{countFor(status)}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-3 text-center">
          <p className="text-sm font-medium">Your pipeline will appear here</p>
          <p className="mt-1 text-xs text-muted-foreground">Record an application to see its progress.</p>
        </div>
      )}
    </section>
  );
}
