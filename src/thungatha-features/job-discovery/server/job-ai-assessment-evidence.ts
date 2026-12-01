import type { MatchAssessmentInput } from "./job-ai-schemas";

export function validateAssessmentEvidence(
  assessment: MatchAssessmentInput,
  allowedJobRefs: Set<string>,
  allowedProfileRefs: Set<string>,
): void {
  const jobReferences = [
    ...assessment.semanticAlignment.jobEvidenceRefs,
    ...assessment.requirements.flatMap((item) => item.jobEvidenceRefs),
    ...assessment.gaps.flatMap((item) => item.jobEvidenceRefs),
  ];
  const profileReferences = [
    ...assessment.semanticAlignment.profileEvidenceRefs,
    ...assessment.requirements.flatMap((item) => item.profileEvidenceRefs),
    ...assessment.gaps.flatMap((item) => item.profileEvidenceRefs),
  ];
  const invalidJobReferences = [
    ...new Set(jobReferences.filter((ref) => !allowedJobRefs.has(ref))),
  ];
  const invalidProfileReferences = [
    ...new Set(profileReferences.filter((ref) => !allowedProfileRefs.has(ref))),
  ];
  if (invalidJobReferences.length || invalidProfileReferences.length) {
    const details = [
      invalidJobReferences.length
        ? `unknown job evidence IDs: ${invalidJobReferences.join(", ")}`
        : null,
      invalidProfileReferences.length
        ? `unknown Profile evidence IDs: ${invalidProfileReferences.join(", ")}`
        : null,
    ]
      .filter(Boolean)
      .join("; ");
    throw new Error(
      `AI assessment referenced evidence outside the supplied sources (${details}).`,
    );
  }
}
