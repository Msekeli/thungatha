import type { Dispatch, SetStateAction } from "react";
import type { Feed, Job } from "../job-discovery-utils";

type SetValue<T> = Dispatch<SetStateAction<T>>;
type UndoAction = {
  jobId: string;
  title: string;
  employerName: string;
  dismissalScope: "job" | "employer";
  previousState: "saved" | "dismissed" | null;
  nextState: "saved" | "dismissed" | null;
};

function normalizeEmployerName(value: string | null | undefined) {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function applyJobStateLocally({
  job,
  nextState,
  dismissalScope,
  previousState,
  recordUndo,
  setFeed,
  setDetail,
  setSelectedId,
  setUndoAction,
}: {
  job: Job;
  nextState: "saved" | "dismissed" | null;
  dismissalScope: "job" | "employer";
  previousState: "saved" | "dismissed" | null;
  recordUndo: boolean;
  setFeed: SetValue<Feed | null>;
  setDetail: SetValue<Job | null>;
  setSelectedId: SetValue<string | null>;
  setUndoAction: (value: UndoAction | null) => void;
}) {
  setFeed((current) => {
    if (!current) return current;

    if (nextState === "dismissed") {
      const jobs = current.jobs.filter((item) => {
        if (dismissalScope === "employer") {
          return (
            normalizeEmployerName(item.employer_name) !==
            normalizeEmployerName(job.employer_name)
          );
        }
        return item.id !== job.id;
      });
      const removedCount = current.jobs.length - jobs.length;
      const remainingTotal = Math.max(0, current.total - removedCount);
      return {
        ...current,
        jobs,
        total: remainingTotal,
        totalPages: Math.ceil(remainingTotal / current.pageSize),
      };
    }

    return {
      ...current,
      jobs: current.jobs.map((item) =>
        item.id === job.id ? { ...item, state: nextState } : item,
      ),
    };
  });

  setDetail((current) =>
    current?.id === job.id ? { ...current, state: nextState } : current,
  );
  if (nextState === "dismissed") {
    setSelectedId((current) => (current === job.id ? null : current));
  }
  if (recordUndo) {
    setUndoAction({
      jobId: job.id,
      title: job.title,
      employerName: job.employer_name ?? "Company",
      dismissalScope,
      previousState,
      nextState,
    });
  }
}
