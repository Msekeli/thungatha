import { Button } from "@/components/ui/button";
import type { ApplicationRecord } from "../types/application";
import { ApplicationEmptyState } from "./application-empty-state";
import { ApplicationFilters } from "./application-filters";
import { ApplicationList } from "./application-list";

type Props = {
  applications: ApplicationRecord[];
  filtered: ApplicationRecord[];
  selectedFilter: string;
  onFilter: (value: string) => void;
  query: string;
  onQuery: (value: string) => void;
  onOpen: (application: ApplicationRecord) => void;
  onRecord: () => void;
};

export function ApplicationsPanel(props: Props) {
  const { applications, filtered, selectedFilter, onFilter, query, onQuery, onOpen, onRecord } = props;
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
      <header className="mb-4 flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-card-foreground">Your applications</h2>
          <p className="mt-1 text-xs text-muted-foreground">Search, filter and open an application to review its details and history.</p>
        </div>
        <span className="text-xs text-muted-foreground">Showing {filtered.length} of {applications.length}</span>
      </header>
      <div className="shrink-0">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Filter applications by status</p>
        <ApplicationFilters selected={selectedFilter} onSelect={onFilter} query={query} onQueryChange={onQuery} />
      </div>
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        {applications.length === 0 ? <ApplicationEmptyState onRecord={onRecord} /> :
          filtered.length === 0 ? <div className="flex min-h-56 flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 text-center">
            <p className="font-medium">No matching applications</p>
            <p className="mt-1 text-sm text-muted-foreground">Try another search term or choose a different status.</p>
            <Button className="mt-4" size="sm" variant="outline" onClick={() => { onQuery(""); onFilter("All"); }}>Clear filters</Button>
          </div> : <ApplicationList applications={filtered} onOpen={onOpen} />}
      </div>
    </section>
  );
}
