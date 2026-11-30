"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";
import { mapApplications } from "../server/application-mapper";

export function useJobTracking() {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationRecord | null>(null);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const response = await fetch("/api/applications");
    if (!response.ok) throw new Error("Could not load your applications.");
    const result = await response.json();
    const records = mapApplications(result.applications, result.history);
    setApplications(records);
    setSelectedApplication((selected) => records.find((item) => item.id === selected?.id) ?? null);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refresh)
      .catch(() => setError("Your application records could not be loaded."))
      .finally(() => setLoading(false));
  }, [refresh]);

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
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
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
        nextAction: application.nextAction?.trim() || null,
        nextActionDate: application.nextActionDate || null,
      }),
    });
    if (!response.ok) throw new Error("The application could not be saved.");
    await refresh();
  }

  async function updateDetails(id: string, payload: Record<string, unknown>) {
    const response = await fetch(`/api/applications/${id}/details`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) { setError("Application details could not be saved."); return; }
    setError("");
    await refresh();
  }

  async function updateNextAction(id: string, action: string, date: string) {
    await updateDetails(id, { nextAction: action, nextActionDate: date || null });
  }

  async function updateNotes(id: string, notes: string) {
    await updateDetails(id, { notes });
  }

  function countFor(status: ApplicationStatus) {
    return applications.filter((item) => item.status === status).length;
  }

  return {
    applications, selectedApplication, setSelectedApplication, selectedFilter,
    setSelectedFilter, query, setQuery, filteredApplications, updateStatus,
    correctStatus, addApplication, updateNextAction, updateNotes, countFor, loading, error,
  };
}
