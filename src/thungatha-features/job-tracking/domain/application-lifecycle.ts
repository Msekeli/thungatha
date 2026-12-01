import type {
  ApplicationRecord,
  ApplicationStatus,
  ApplicationStatusHistoryEntry,
} from "../types/application";

const transitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  Draft: ["Submitted"],
  Submitted: ["Under review", "Interview", "Offer", "Rejected", "Withdrawn"],
  "Under review": ["Interview", "Offer", "Rejected", "Withdrawn"],
  Interview: ["Offer", "Rejected", "Withdrawn"],
  Offer: ["Accepted", "Rejected", "Withdrawn"],
  Accepted: [],
  Rejected: [],
  Withdrawn: [],
};

export function allowedApplicationTransitions(status: ApplicationStatus) {
  return transitions[status];
}

export function isValidApplicationTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
) {
  return from !== to && transitions[from].includes(to);
}

function appendEvent(
  record: ApplicationRecord,
  toStatus: ApplicationStatus,
  event: ApplicationStatusHistoryEntry,
): ApplicationRecord {
  const terminal = toStatus === "Rejected" || toStatus === "Withdrawn";
  return {
    ...record,
    status: toStatus,
    jobDescription: terminal ? "" : record.jobDescription,
    statusHistory: [...record.statusHistory, event],
  };
}

export function applyApplicationStatusChange(
  record: ApplicationRecord,
  toStatus: ApplicationStatus,
  changedAt: string,
  id: string,
): ApplicationRecord | null {
  if (!isValidApplicationTransition(record.status, toStatus)) return null;
  return appendEvent(record, toStatus, {
    id, fromStatus: record.status, toStatus, changedAt, actor: "user",
    eventType: "transition",
  });
}

export function correctApplicationStatus(
  record: ApplicationRecord,
  toStatus: ApplicationStatus,
  reason: string,
  changedAt: string,
  id: string,
): ApplicationRecord | null {
  const explanation = reason.trim();
  if (!explanation || record.status === toStatus) return null;
  return appendEvent(record, toStatus, {
    id, fromStatus: record.status, toStatus, changedAt, actor: "user",
    eventType: "correction", reason: explanation,
  });
}
