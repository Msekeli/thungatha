import "server-only";
import { createServiceClient, JOB_AI_ASSESSMENT_VERSION } from "./job-ai-context";

export async function requeueCompletedJobAiTask(input: {
  userId: string;
  jobId: string;
  profileVersion: number;
  contextHash: string;
}): Promise<boolean> {
  const now = new Date().toISOString();
  const { data, error } = await createServiceClient()
    .from("ai_task_queue")
    .update({
      status: "pending",
      attempts: 0,
      available_at: now,
      locked_at: null,
      last_error:
        "Completed task had no persisted assessment; queued for recovery.",
      updated_at: now,
    })
    .eq("task_type", "job_fit_assessment")
    .eq("user_id", input.userId)
    .eq("job_id", input.jobId)
    .eq("profile_version", input.profileVersion)
    .eq("job_context_hash", input.contextHash)
    .eq("assessment_version", JOB_AI_ASSESSMENT_VERSION)
    .eq("status", "completed")
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function retryFailedJobAiTask(input: {
  userId: string;
  jobId: string;
  profileVersion: number;
  contextHash: string;
}): Promise<boolean> {
  const now = new Date().toISOString();
  const { data, error } = await createServiceClient()
    .from("ai_task_queue")
    .update({
      status: "pending",
      attempts: 0,
      available_at: now,
      locked_at: null,
      last_error: null,
      updated_at: now,
    })
    .eq("task_type", "job_fit_assessment")
    .eq("user_id", input.userId)
    .eq("job_id", input.jobId)
    .eq("profile_version", input.profileVersion)
    .eq("job_context_hash", input.contextHash)
    .eq("assessment_version", JOB_AI_ASSESSMENT_VERSION)
    .in("status", ["failed", "completed"])
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}
