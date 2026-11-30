import "server-only";
import {
  JOB_AI_ASSESSMENT_VERSION,
  JOB_AI_UNDERSTANDING_VERSION,
  createServiceClient,
  getConfirmedProfileVersion,
  getJobAiTaskStatus,
  retryFailedJobAiTask,
  requeueCompletedJobAiTask,
  isUsableJobDescription,
} from "./job-ai-queue-eligibility";
import { enqueueJobRows } from "./job-ai-queue-enqueue";
export { enqueueImportedJobAssessments } from "./job-ai-import-queue";

export {
  JOB_AI_ASSESSMENT_VERSION,
  JOB_AI_UNDERSTANDING_VERSION,
  isUsableJobDescription,
  getJobAiTaskStatus,
  retryFailedJobAiTask,
  requeueCompletedJobAiTask,
};

const BACKFILL_BATCH_SIZE = 500;

export async function enqueueVisibleJobAssessments(
  userId: string,
  jobIds: string[],
) {
  const uniqueIds = [...new Set(jobIds)].filter(Boolean);
  if (!uniqueIds.length) return 0;
  const profileVersion = await getConfirmedProfileVersion(userId);
  if (profileVersion === null) return 0;

  const { data, error } = await createServiceClient()
    .from("jobs")
    .select("id,title,employer_name,location_text,description")
    .in("id", uniqueIds);
  if (error) throw error;
  return enqueueJobRows(userId, profileVersion, data ?? []);
}


/** Backfill the complete catalogue in pages; database deduplication prevents duplicate work. */
export async function enqueueAllJobAssessments(userId: string) {
  const profileVersion = await getConfirmedProfileVersion(userId);
  if (profileVersion === null) return { queued: 0, eligible: 0 };

  const db = createServiceClient();
  let queued = 0;
  let eligible = 0;
  let offset = 0;
  while (true) {
    const { data, error } = await db
      .from("jobs")
      .select("id,title,employer_name,location_text,description")
      .order("id", { ascending: true })
      .range(offset, offset + BACKFILL_BATCH_SIZE - 1);
    if (error) throw error;
    const batch = data ?? [];
    if (!batch.length) break;
    eligible += batch.filter((job) =>
      isUsableJobDescription(job.description),
    ).length;
    queued += await enqueueJobRows(userId, profileVersion, batch);
    offset += batch.length;
    if (batch.length < BACKFILL_BATCH_SIZE) break;
  }
  return { queued, eligible };
}
