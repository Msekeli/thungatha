import type { CvTailoringDraft } from "./cv-tailoring-draft-repository";
import type { resolveCvJobContext } from "./job-context-service";

export function isCvDraftJobContextCurrent(
  draft: CvTailoringDraft,
  job: Awaited<ReturnType<typeof resolveCvJobContext>>,
) {
    const snapshot = draft.source_job_snapshot as {
      title?: string;
      company?: string | null;
      location?: string | null;
      descriptionFingerprint?: string;
      jobId?: string | null;
    } | null;
    const jobMismatch =
      snapshot?.descriptionFingerprint !== job.descriptionFingerprint ||
      snapshot.title !== job.title ||
      snapshot.company !== job.company ||
      snapshot.location !== job.location ||
      (job.jobId && draft.source_job_id !== job.jobId) ||
      (snapshot?.jobId && snapshot.jobId !== job.jobId);
  return !jobMismatch;
}
