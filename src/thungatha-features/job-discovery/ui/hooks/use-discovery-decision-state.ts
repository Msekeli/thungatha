import { useState } from "react";
import type { Job, JobActivity } from "../job-discovery-utils";

export function useDiscoveryDecisionState() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [stateBusy, setStateBusy] = useState(false);
  const [stateError, setStateError] = useState<string | null>(null);
  const [stateMessage, setStateMessage] = useState<string | null>(null);
  const [pendingDismissJob, setPendingDismissJob] = useState<Job | null>(null);
  const [undoAction, setUndoAction] = useState<{
    jobId: string; title: string; employerName: string;
    dismissalScope: "job" | "employer";
    previousState: "saved" | "dismissed" | null;
    nextState: "saved" | "dismissed" | null;
  } | null>(null);
  const [jobActivity, setJobActivity] = useState<{ jobId: string; activity: JobActivity } | null>(null);
  const [activityError, setActivityError] = useState<string | null>(null);
  const [forceAppliedPrompt, setForceAppliedPrompt] = useState(false);
  const [dismissedPromptForJobId, setDismissedPromptForJobId] = useState<string | null>(null);
  const [matchOpen, setMatchOpen] = useState(false);
  const [matchAnchorEl, setMatchAnchorEl] = useState<HTMLElement | null>(null);
  const [applicationPromptAnchorEl, setApplicationPromptAnchorEl] = useState<HTMLElement | null>(null);
  return {
    isAuthenticated, setIsAuthenticated, stateBusy, setStateBusy, stateError, setStateError,
    stateMessage, setStateMessage, pendingDismissJob, setPendingDismissJob,
    undoAction, setUndoAction, jobActivity, setJobActivity, activityError, setActivityError,
    forceAppliedPrompt, setForceAppliedPrompt, dismissedPromptForJobId, setDismissedPromptForJobId,
    matchOpen, setMatchOpen, matchAnchorEl, setMatchAnchorEl,
    applicationPromptAnchorEl, setApplicationPromptAnchorEl,
  };
}
