import type { ApplicationRecord } from "../types/application";

export function ApplicationNotes({ application }: { application: ApplicationRecord }) {
  return (
    <section className="space-y-2" aria-labelledby="application-notes-heading">
      <h3 id="application-notes-heading" className="text-sm font-semibold">Notes</h3>
      {application.notes ? <p className="whitespace-pre-wrap rounded-lg border border-border bg-card p-3 text-sm leading-6 text-muted-foreground">{application.notes}</p> :
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">No notes have been added to this application.</p>}
    </section>
  );
}
