import { z } from "zod";
import { validateCvTailoringResponse } from "./cv-tailoring-response-refinement";
import { toGeminiResponseSchema } from "./cv-tailoring-gemini-schema";

const evidenceRef = () => z.string().min(1);

export function createCvTailoringResponseSchema(
  profileEvidenceIds: string[],
  jobEvidenceIds: string[],
  targetPaths: string[],
  requirementIds: string[],
) {
  const allowedProfileRefs = new Set(profileEvidenceIds);
  const allowedJobRefs = new Set(jobEvidenceIds);
  const allowedTargetPaths = new Set(targetPaths);
  const allowedRequirementIds = new Set(requirementIds);
  const validator = z
    .object({
      suggestions: z.array(
        z
          .object({
            targetPath: evidenceRef(),
            originalText: z.string().nullable(),
            proposedText: z.string().min(1),
            reason: z.string().min(1),
            profileEvidenceRefs: z.array(evidenceRef()).min(1),
            requirementIds: z.array(evidenceRef()),
            jobEvidenceRefs: z.array(evidenceRef()).min(1),
          })
          .strict(),
      ),
      coveredRequirementIds: z.array(evidenceRef()),
      gaps: z.array(
        z
          .object({
            requirementId: evidenceRef(),
            explanation: z.string().min(1),
            jobEvidenceRefs: z.array(evidenceRef()).min(1),
          })
          .strict(),
      ),
    })
    .strict()
    .superRefine((output, context) =>
      validateCvTailoringResponse(
        output,
        context,
        allowedTargetPaths,
        allowedProfileRefs,
        allowedJobRefs,
        allowedRequirementIds,
        requirementIds,
      ),
    );;
  return { validator, responseSchema: toGeminiResponseSchema(validator) };
}
