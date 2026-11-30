"use client";

import { useEffect, useMemo, useState } from "react";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";

type ApiRow = Record<string, any>;
function mapApplications(rows: ApiRow[], history: ApiRow[]): ApplicationRecord[] {
  return rows.map((row) => ({
    id: row.id, company: row.company, jobTitle: row.job_title,
    applicationDate: row.application_date, source: row.source_label,
    url: row.source_url ?? "", status: row.status, notes: row.notes,
    jobDescription: row.job_description_snapshot,
    nextAction: row.next_action ?? "", nextActionDate: row.next_action_date ?? "",
    statusHistory: history.filter((event) => event.application_id === row.id).map((event) => ({
      id: event.id, fromStatus: event.from_status, toStatus: event.to_status,
      changedAt: event.changed_at, actor: "user" as const,
      eventType: event.event_type, reason: event.reason ?? undefined,
    })),
  }));
}

export function useJobTracking() {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationRecord | null>(null);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    const response = await fetch("/api/applications");
    if (!response.ok) throw new Error("Could not load your applications.");
    const result = await response.json();
    const records = mapApplications(result.applications, result.history);
    setApplications(records);
    setSelectedApplication((selected) => records.find((item) => item.id === selected?.id) ?? null);
  }

  useEffect(() => {
    refresh().catch(() => setError("Your application records could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const filteredApplications = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return applications.filter((item) => {
      const statusMatch = selectedFilter === "All" || item.status === selectedFilter;
      const textMatch = !term || item.company.toLocaleLowerCase().includes(term) ||
        item.jobTitle.toLocaleLowerCase().includes(term);
      return statusMatch && textMatch;
    });
  }, [applications, query, selectedFilter]);

  async function updateStatus(id: string, status: ApplicationStatus) {
    const response = await fetch(`/api/applications/${id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) { setError("That status change was not accepted."); return; }
    await refresh();
  }

  async function correctStatus(id: string, status: ApplicationStatus, reason: string) {
    const response = await fetch(`/api/applications/${id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, correctionReason: reason }),
    });
    if (!response.ok) { setError("The status correction could not be saved."); return; }
    await refresh();
  }

  async function addApplication(application: Omit<ApplicationRecord, "id">) {
    const response = await fetch("/api/applications", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: application.company, jobTitle: application.jobTitle,
        applicationDate: application.applicationDate, sourceKind: "external",
        sourceLabel: application.source || "External", sourceUrl: application.url || null,
        status: application.status, notes: application.notes,
        jobDescriptionSnapshot: application.jobDescription,
      }),
    });
    if (!response.ok) throw new Error("The application could not be saved.");
    await refresh();
  }

  async function updateNextAction(id: string, nextAction: string, nextActionDate: string) {
    setError("Next-action persistence is not available yet.");
  }

  function countFor(status: ApplicationStatus) {
    return applications.filter((item) => item.status === status).length;
  }

  return {
    applications, selectedApplication, setSelectedApplication, selectedFilter,
    setSelectedFilter, query, setQuery, filteredApplications, updateStatus,
    correctStatus, addApplication, updateNextAction, countFor, loading, error,
  };
}
