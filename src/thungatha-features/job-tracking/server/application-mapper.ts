import { jobDescriptionToText } from "@/lib/text/job-description";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";

type HistoryRow = {
  id: string; application_id: string; from_status: ApplicationStatus | null;
  to_status: ApplicationStatus; changed_at: string;
  event_type: "initial" | "transition" | "correction"; reason: string | null;
};
type ApplicationRow = {
  id: string; company: string; job_title: string; application_date: string;
  source_label: string; source_url: string | null; status: ApplicationStatus;
  notes: string; job_description_snapshot: string;
  next_action: string | null; next_action_date: string | null;
};

export function mapApplications(rows: ApplicationRow[], history: HistoryRow[]) {
  return rows.map((row): ApplicationRecord => ({
    id: row.id, company: row.company, jobTitle: row.job_title,
    applicationDate: row.application_date, source: row.source_label,
    url: row.source_url ?? "", status: row.status, notes: row.notes,
    jobDescription: jobDescriptionToText(row.job_description_snapshot ?? ""),
    nextAction: row.next_action ?? "", nextActionDate: row.next_action_date ?? "",
    statusHistory: history.filter((event) => event.application_id === row.id).map((event) => ({
      id: event.id, fromStatus: event.from_status, toStatus: event.to_status,
      changedAt: event.changed_at, actor: "user" as const,
      eventType: event.event_type,
      reason: event.reason ?? undefined,
    })),
  }));
}
