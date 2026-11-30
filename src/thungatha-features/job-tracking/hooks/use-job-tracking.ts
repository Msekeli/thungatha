"use client";

import { useMemo, useState } from "react";
import type { ApplicationRecord, ApplicationStatus } from "../types/application";

export function useJobTracking() {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<ApplicationRecord | null>(null);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [query, setQuery] = useState("");
  const filteredApplications = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return applications.filter((item) => {
      const statusMatch = selectedFilter === "All" || item.status === selectedFilter;
      const textMatch = !term || item.company.toLocaleLowerCase().includes(term) ||
        item.jobTitle.toLocaleLowerCase().includes(term);
      return statusMatch && textMatch;
    });
  }, [applications, query, selectedFilter]);

  function updateRecord(id: string, transform: (item: ApplicationRecord) => ApplicationRecord) {
    setApplications((items) => items.map((item) => item.id === id ? transform(item) : item));
    setSelectedApplication((item) => item?.id === id ? transform(item) : item);
  }

  function updateStatus(id: string, status: ApplicationStatus) {
    const changedAt = new Date().toISOString();
    const historyId = crypto.randomUUID();
    updateRecord(id, (item) => item.status === status ? item : {
      ...item, status,
      jobDescription: status === "Rejected" || status === "Withdrawn" ? "" : item.jobDescription,
      statusHistory: [...item.statusHistory, {
        id: historyId, fromStatus: item.status, toStatus: status,
        changedAt, actor: "user",
      }],
    });
  }

  function addApplication(application: Omit<ApplicationRecord, "id">) {
    setApplications((items) => [{ ...application, id: crypto.randomUUID() }, ...items]);
  }

  function updateNextAction(id: string, nextAction: string, nextActionDate: string) {
    updateRecord(id, (item) => ({ ...item, nextAction, nextActionDate }));
  }

  function countFor(status: ApplicationStatus) {
    return applications.filter((item) => item.status === status).length;
  }

  return {
    applications, selectedApplication, setSelectedApplication, selectedFilter,
    setSelectedFilter, query, setQuery, filteredApplications, updateStatus,
    addApplication, updateNextAction, countFor,
  };
}
