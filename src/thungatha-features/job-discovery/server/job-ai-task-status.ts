import "server-only";
import { createServiceClient, JOB_AI_ASSESSMENT_VERSION } from "./job-ai-context";

export async function getConfirmedProfileVersion(userId: string) {
  const { data, error } = await createServiceClient()
    .from("profiles")
    .select("profile_version,confirmed_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data?.confirmed_at) return null;
  return data.profile_version ?? 1;
}

export async function getJobAiTaskStatus(input: {
  userId: string;
  jobId: string;
  profileVersion: number;
  contextHash: string;
}): Promise<
  "pending" | "processing" | "failed" | "completed" | "unavailable" | null
> {
  const { data, error } = await createServiceClient()
    .from("ai_task_queue")
    .select("status")
    .eq("task_type", "job_fit_assessment")
    .eq("user_id", input.userId)
    .eq("job_id", input.jobId)
    .eq("profile_version", input.profileVersion)
    .eq("job_context_hash", input.contextHash)
    .eq("assessment_version", JOB_AI_ASSESSMENT_VERSION)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (
    (data?.status as
      | "pending"
      | "processing"
      | "failed"
      | "completed"
      | "unavailable"
      | undefined) ?? null
  );
}

