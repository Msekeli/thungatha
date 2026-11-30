"use client";

import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarClock,
  Plus,
  Send,
  Trophy,
  Building2,
  ExternalLink,
  Clock3,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { ApplicationStatusBadge } from "./application-status-badge";
import { ApplicationEmptyState } from "./application-empty-state";
import { ApplicationFilters } from "./application-filters";
import { ApplicationStatCard } from "./application-stat-card";
import { ApplicationList } from "./application-list";
import { RecordApplicationDialog } from "./record-application-dialog";
import { applicationStatuses, type ApplicationRecord, type ApplicationStatus } from "../types/application";

const pipelineStages: ApplicationStatus[] = [
  "Draft",
  "Submitted",
  "Under review",
  "Interview",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

export function JobTrackingDashboard() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "applications">("overview");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationRecord | null>(null);

  const filteredApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return applications.filter((application) => {
      const matchesStatus =
        selectedFilter === "All" || application.status === selectedFilter;
      const matchesQuery =
        !normalizedQuery ||
        application.company.toLocaleLowerCase().includes(normalizedQuery) ||
        application.jobTitle.toLocaleLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [applications, query, selectedFilter]);

  const countFor = (status: ApplicationStatus) =>
    applications.filter((application) => application.status === status).length;
  const awaitingResponse = countFor("Submitted") + countFor("Under review");
  const interviewCount = countFor("Interview");
  const offerCount = countFor("Offer");
  const activePipelineCount = applications.filter((application) =>
    ["Submitted", "Under review", "Interview", "Offer"].includes(application.status),
  ).length;

  function updateApplicationStatus(id: string, status: ApplicationStatus) {
    const changedAt = new Date().toISOString();
    const historyEntryId = crypto.randomUUID();
    const updateRecord = (application: ApplicationRecord): ApplicationRecord => {
      if (application.id !== id || application.status === status) return application;

      return {
        ...application,
        status,
        jobDescription:
          status === "Rejected" || status === "Withdrawn"
            ? ""
            : application.jobDescription,
        statusHistory: [
          ...application.statusHistory,
          {
            id: historyEntryId,
            fromStatus: application.status,
            toStatus: status,
            changedAt,
            actor: "user",
          },
        ],
      };
    };

    setApplications((current) => current.map(updateRecord));
    setSelectedApplication((current) => current ? updateRecord(current) : current);
  }

  function addApplication(application: Omit<ApplicationRecord, "id">) {
    setApplications((current) => [
      { ...application, id: crypto.randomUUID() },
      ...current,
    ]);
  }

  function updateNextAction(id: string, nextAction: string, nextActionDate: string) {
    const updateRecord = (application: ApplicationRecord): ApplicationRecord =>
      application.id === id
        ? { ...application, nextAction, nextActionDate }
        : application;
    setApplications((current) => current.map(updateRecord));
    setSelectedApplication((current) => current ? updateRecord(current) : current);
  }

  const today = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  })();

  const upcomingActions = applications
    .filter((application) =>
      Boolean(application.nextAction?.trim() && application.nextActionDate),
    )
    .sort((a, b) => (a.nextActionDate ?? "").localeCompare(b.nextActionDate ?? ""));
  const overdueActionCount = upcomingActions.filter(
    (application) => (application.nextActionDate ?? "") < today,
  ).length;

  function formatActionDate(value: string) {
    return new Intl.DateTimeFormat("en-ZA", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(`${value}T00:00:00`));
  }

  const stats = [
    {
      label: "Total applications",
      value: applications.length,
      description: "All roles you have recorded",
      icon: BriefcaseBusiness,
    },
    {
      label: "Awaiting response",
      value: awaitingResponse,
      description: "Submitted or under review",
      icon: Send,
    },
    {
      label: "Interviews",
      value: interviewCount,
      description: "Applications at interview stage",
      icon: CalendarClock,
    },
    {
      label: "Offers received",
      value: offerCount,
      description: "Offers that need your attention",
      icon: Trophy,
    },
  ];

  return (
    <div className="th-job-tracking-page flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mx-auto flex h-full min-h-0 w-full max-w-[1440px] flex-1 flex-col gap-3 px-1 pb-3">
        <div className="flex shrink-0 flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-full rounded-lg border border-border bg-muted/40 p-1 sm:w-auto" role="tablist" aria-label="Job Tracking views">
            <button
              id="job-tracking-overview-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === "overview"}
              aria-controls="job-tracking-overview-panel"
              onClick={() => setActiveTab("overview")}
              className={`min-h-9 flex-1 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none ${activeTab === "overview" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Overview
            </button>
            <button
              id="job-tracking-applications-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === "applications"}
              aria-controls="job-tracking-applications-panel"
              onClick={() => setActiveTab("applications")}
              className={`min-h-9 flex-1 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none ${activeTab === "applications" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Applications <span className="ml-1 text-xs text-muted-foreground">({applications.length})</span>
            </button>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="w-full sm:w-auto">
            <Plus data-icon="inline-start" />
            Record an application
          </Button>
        </div>

        {activeTab === "overview" && (
          <div id="job-tracking-overview-panel" role="tabpanel" aria-labelledby="job-tracking-overview-tab" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain pr-1">
        <section className="grid shrink-0 gap-2 sm:grid-cols-2 xl:grid-cols-4" aria-label="Application overview">
          {stats.map((item) => (
            <ApplicationStatCard key={item.label} {...item} />
          ))}
        </section>

        <section className="shrink-0 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4" aria-labelledby="pipeline-overview-heading">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="pipeline-overview-heading" className="font-semibold text-card-foreground">
                Pipeline overview
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                A breakdown of the current stage of your recorded applications.
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              {activePipelineCount} active {activePipelineCount === 1 ? "application" : "applications"}
            </span>
          </div>
          {applications.length > 0 ? (
            <>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted" aria-label="Application status distribution">
                {pipelineStages.map((status) => {
                  const count = countFor(status);
                  return count > 0 ? (
                    <div
                      key={status}
                      title={`${status}: ${count}`}
                      className={
                        status === "Interview" ? "bg-violet-500" :
                        status === "Offer" || status === "Accepted" ? "bg-emerald-500" :
                        status === "Rejected" ? "bg-rose-500" :
                        status === "Withdrawn" ? "bg-muted-foreground/50" :
                        status === "Under review" ? "bg-amber-500" :
                        status === "Submitted" ? "bg-sky-500" : "bg-primary/50"
                      }
                      style={{ width: `${(count / applications.length) * 100}%` }}
                    />
                  ) : null;
                })}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 xl:grid-cols-8">
                {pipelineStages.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setSelectedFilter(status);
                      setActiveTab("applications");
                    }}
                    className="group flex min-w-0 items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label={`Filter by ${status}: ${countFor(status)} applications`}
                  >
                    <span className={
                      "size-2.5 shrink-0 rounded-full " +
                      (status === "Interview" ? "bg-violet-500" :
                      status === "Offer" || status === "Accepted" ? "bg-emerald-500" :
                      status === "Rejected" ? "bg-rose-500" :
                      status === "Withdrawn" ? "bg-muted-foreground/50" :
                      status === "Under review" ? "bg-amber-500" :
                      status === "Submitted" ? "bg-sky-500" : "bg-primary/50")
                    } />
                    <span className="min-w-0">
                      <span className="block truncate text-xs text-muted-foreground group-hover:text-foreground">{status}</span>
                      <span className="block text-sm font-semibold tabular-nums text-foreground">{countFor(status)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-3 text-center">
              <p className="text-sm font-medium text-foreground">Your pipeline will appear here</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Record an application to start seeing how your opportunities progress.
              </p>
            </div>
          )}
        </section>

        <section className="shrink-0 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4" aria-labelledby="upcoming-actions-heading">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="upcoming-actions-heading" className="font-semibold text-card-foreground">Upcoming actions</h2>
              <p className="mt-1 text-xs text-muted-foreground">Your planned follow-ups and application next steps.</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-muted-foreground">{upcomingActions.length} scheduled</span>
              {overdueActionCount > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-destructive">
                  <AlertTriangle aria-hidden="true" className="size-3.5" />
                  {overdueActionCount} overdue
                </span>
              )}
            </div>
          </div>
          {upcomingActions.length > 0 ? (
            <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {upcomingActions.slice(0, 6).map((application) => {
                const isOverdue = (application.nextActionDate ?? "") < today;
                return (
                  <li key={application.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedApplication(application)}
                      className="flex w-full items-start gap-3 rounded-lg border border-border bg-background p-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className={`mt-0.5 rounded-md p-2 ${isOverdue ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                        <Clock3 aria-hidden="true" className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{application.nextAction}</span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{application.jobTitle} · {application.company}</span>
                        <span className={`mt-1 block text-xs font-medium ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}>
                          {isOverdue ? "Overdue · " : "Due · "}{formatActionDate(application.nextActionDate ?? "")}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-4 text-center">
              <p className="text-sm font-medium text-foreground">No upcoming actions</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add a follow-up date or next step to an application. This is a planning list, not a notification service.
              </p>
            </div>
          )}
          {upcomingActions.length > 6 && (
            <p className="mt-2 text-right text-xs text-muted-foreground">
              Showing 6 of {upcomingActions.length}. Open an application to review its next step.
            </p>
          )}
        </section>

          </div>
        )}

        {activeTab === "applications" && (
        <section id="job-tracking-applications-panel" role="tabpanel" aria-labelledby="job-tracking-applications-tab" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
          <div className="mb-4 flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-card-foreground">Your applications</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Search, filter and open an application to review its details and history.
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              Showing {filteredApplications.length} of {applications.length}
            </span>
          </div>
          <div className="shrink-0">
            <p className="mb-2 text-xs font-medium text-muted-foreground">Filter applications by status</p>
            <ApplicationFilters
              selected={selectedFilter}
              onSelect={setSelectedFilter}
              query={query}
              onQueryChange={setQuery}
            />
          </div>
          <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
            {applications.length === 0 ? (
              <ApplicationEmptyState onRecord={() => setDialogOpen(true)} />
            ) : filteredApplications.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 text-center">
                <p className="font-medium text-foreground">No matching applications</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another search term or choose a different status.
                </p>
                <Button
                  className="mt-4"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setSelectedFilter("All");
                  }}
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              <ApplicationList
                applications={filteredApplications}
                onOpen={setSelectedApplication}
              />
            )}
          </div>
        </section>
        )}
        <p className="shrink-0 pt-1 text-right text-[11px] text-muted-foreground">
          Preview only · Records reset when this page session ends.
        </p>
      </div>

      <RecordApplicationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={addApplication}
      />

      {selectedApplication && (
        <Modal
          title={selectedApplication.jobTitle}
          description={selectedApplication.company}
          onClose={() => setSelectedApplication(null)}
        >
          <div className="space-y-5">
            <section className="rounded-xl border border-border bg-muted/20 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Building2 aria-hidden="true" className="size-4 shrink-0" />
                    <span className="truncate">{selectedApplication.company}</span>
                  </div>
                  <ApplicationStatusBadge status={selectedApplication.status} />
                </div>
                <div className="w-full sm:max-w-48">
                  <label htmlFor="application-status" className="mb-1.5 block text-xs font-medium text-muted-foreground">Update application status</label>
                  <NativeSelect
                    id="application-status"
                    value={selectedApplication.status}
                    onChange={(event) => updateApplicationStatus(selectedApplication.id, event.target.value as ApplicationStatus)}
                  >
                    {applicationStatuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </NativeSelect>
                </div>
              </div>
              <dl className="mt-4 grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Application date</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    {selectedApplication.applicationDate || "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Application source</dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    {selectedApplication.source || "Not provided"}
                  </dd>
                </div>
              </dl>
              {selectedApplication.url && (
                <a
                  href={selectedApplication.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Open application destination
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              )}
            </section>

            {(selectedApplication.status === "Rejected" || selectedApplication.status === "Withdrawn") && (
              <div className="rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
                The application is in a terminal status. Its full job-description snapshot is cleared in this UI preview; server-side permanent cleanup is not implemented yet.
              </div>
            )}

            {selectedApplication.jobDescription && (
              <section className="space-y-2" aria-labelledby="application-description-heading">
                <h3 id="application-description-heading" className="text-sm font-semibold text-foreground">Job description snapshot</h3>
                <div className="max-h-56 overflow-y-auto rounded-lg border border-border bg-card p-3">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                    {selectedApplication.jobDescription}
                  </p>
                </div>
              </section>
            )}

            <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4" aria-labelledby="application-next-action-heading">
              <div>
                <h3 id="application-next-action-heading" className="text-sm font-semibold text-foreground">Next action</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">Record what you plan to do and when. No message or reminder is sent.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">
                  Action
                  <Input
                    value={selectedApplication.nextAction ?? ""}
                    onChange={(event) => updateNextAction(selectedApplication.id, event.target.value, selectedApplication.nextActionDate ?? "")}
                    placeholder="e.g. Follow up with recruiter"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Due date
                  <Input
                    type="date"
                    value={selectedApplication.nextActionDate ?? ""}
                    onChange={(event) => updateNextAction(selectedApplication.id, selectedApplication.nextAction ?? "", event.target.value)}
                  />
                </label>
              </div>
              {(selectedApplication.nextAction || selectedApplication.nextActionDate) && (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => updateNextAction(selectedApplication.id, "", "")}
                  >
                    Clear next action
                  </Button>
                </div>
              )}
            </section>

            <section className="space-y-3" aria-labelledby="application-history-heading">
              <div className="flex items-center justify-between">
                <div>
                  <h3 id="application-history-heading" className="text-sm font-semibold text-foreground">Application timeline</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">Recorded status changes for this application.</p>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {selectedApplication.statusHistory.length} {selectedApplication.statusHistory.length === 1 ? "event" : "events"}
                </span>
              </div>
              {selectedApplication.statusHistory.length > 0 ? (
                <ol className="space-y-4 border-l border-border pl-4">
                  {[...selectedApplication.statusHistory].reverse().map((entry) => (
                    <li key={entry.id} className="relative">
                      <span aria-hidden="true" className="absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-background bg-primary" />
                      <p className="text-sm font-medium text-foreground">
                        {entry.fromStatus ? entry.fromStatus + " → " + entry.toStatus : "Application recorded"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.changedAt))}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No status history has been recorded yet.
                </p>
              )}
            </section>

            <section className="space-y-2" aria-labelledby="application-notes-heading">
              <h3 id="application-notes-heading" className="text-sm font-semibold text-foreground">Notes</h3>
              {selectedApplication.notes ? (
                <p className="whitespace-pre-wrap rounded-lg border border-border bg-card p-3 text-sm leading-6 text-muted-foreground">
                  {selectedApplication.notes}
                </p>
              ) : (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No notes have been added to this application.
                </p>
              )}
            </section>
            <div className="flex justify-end border-t border-border pt-4">
              <Button variant="outline" onClick={() => setSelectedApplication(null)}>
                Close details
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
