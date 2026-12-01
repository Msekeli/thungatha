"use client";

import { useCallback } from "react";
import { getApiError, type Feed, type Job } from "../job-discovery-utils";
import { applyJobStateLocally } from "./apply-job-state-locally";

type SetValue<T> = (value: T | ((current: T) => T)) => void;

export function useUpdateJobState(
  stateBusy: boolean,
  setStateBusy: (value: boolean) => void,
  setStateError: (value: string | null) => void,
  setStateMessage: (value: string | null) => void,
  setFeed: SetValue<Feed | null>,
  setDetail: SetValue<Job | null>,
  setSelectedId: SetValue<string | null>,
  setUndoAction: (
    value: {
      jobId: string;
      title: string;
      employerName: string;
      dismissalScope: "job" | "employer";
      previousState: "saved" | "dismissed" | null;
      nextState: "saved" | "dismissed" | null;
    } | null,
  ) => void,
  setRetryFeed: (value: (current: number) => number) => void,
) {
  return useCallback(
    async (
      job: Job,
      nextState: "saved" | "dismissed" | null,
      recordUndo = true,
      dismissalScope: "job" | "employer" = "job",
    ): Promise<boolean> => {
      if (stateBusy) return false;
      const previousState = job.state ?? null;
      setStateBusy(true);
      setStateError(null);
      setStateMessage(null);
      try {
        const response = await fetch(
          "/api/jobs/" + encodeURIComponent(job.id) + "/state",
          {
            method: nextState ? "PUT" : "DELETE",
            headers: {
              Accept: "application/json",
              ...(nextState ? { "Content-Type": "application/json" } : {}),
            },
            ...(nextState
              ? {
                  body: JSON.stringify({
                    state: nextState,
                    ...(nextState === "dismissed"
                      ? { scope: dismissalScope }
                      : {}),
                  }),
                }
              : {}),
            cache: "no-store",
          },
        );
        if (!response.ok) {
          setStateError(await getApiError(response));
          return false;
        }
        applyJobStateLocally({
          job, nextState, dismissalScope, previousState, recordUndo,
          setFeed, setDetail, setSelectedId, setUndoAction,
        });
        setRetryFeed((value) => value + 1);
        return true;
      } catch {
        setStateError(
          "Could not update this job decision. Check your connection and try again.",
        );
        return false;
      } finally {
        setStateBusy(false);
      }
    },
    [
      stateBusy,
      setStateBusy,
      setStateError,
      setStateMessage,
      setFeed,
      setDetail,
      setSelectedId,
      setUndoAction,
      setRetryFeed,
    ],
  );
}
