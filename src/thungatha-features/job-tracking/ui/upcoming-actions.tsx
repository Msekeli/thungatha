import { AlertTriangle, Clock3 } from "lucide-react";
import type { ApplicationRecord } from "../types/application";

type Props = {
  applications: ApplicationRecord[];
  onOpen: (application: ApplicationRecord) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(value + "T00:00:00"));
}

export function UpcomingActions({ applications, onOpen }: Props) {
  const today = new Date().toLocaleDateString("en-CA");
  const items = applications.filter((item) => item.nextAction?.trim() && item.nextActionDate)
    .sort((a, b) => (a.nextActionDate ?? "").localeCompare(b.nextActionDate ?? ""));
  const overdue = items.filter((item) => (item.nextActionDate ?? "") < today).length;
  return (
    <section className="shrink-0 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
      <header className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-card-foreground">Upcoming actions</h2>
          <p className="mt-1 text-xs text-muted-foreground">Your planned follow-ups and application next steps.</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-muted-foreground">{items.length} scheduled</span>
          {overdue > 0 && <span className="inline-flex items-center gap-1 font-medium text-destructive">
            <AlertTriangle aria-hidden="true" className="size-3.5" />{overdue} overdue
          </span>}
        </div>
      </header>
      {items.length ? (
        <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {items.slice(0, 6).map((item) => {
            const late = (item.nextActionDate ?? "") < today;
            return <li key={item.id}>
              <button type="button" onClick={() => onOpen(item)}
                className="flex w-full items-start gap-3 rounded-lg border border-border bg-background p-3 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={"mt-0.5 rounded-md p-2 " + (late ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")}>
                  <Clock3 aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{item.nextAction}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.jobTitle} · {item.company}</span>
                  <span className={"mt-1 block text-xs font-medium " + (late ? "text-destructive" : "text-muted-foreground")}>
                    {late ? "Overdue · " : "Due · "}{formatDate(item.nextActionDate ?? "")}
                  </span>
                </span>
              </button>
            </li>;
          })}
        </ul>
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-4 text-center">
          <p className="text-sm font-medium">No upcoming actions</p>
          <p className="mt-1 text-xs text-muted-foreground">Add a follow-up date or next step. This is a planning list, not a notification service.</p>
        </div>
      )}
      {items.length > 6 && <p className="mt-2 text-right text-xs text-muted-foreground">
        Showing 6 of {items.length}. Open an application to review its next step.
      </p>}
    </section>
  );
}
