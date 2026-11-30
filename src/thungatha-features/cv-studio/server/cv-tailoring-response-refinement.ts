import { z } from "zod";
import { checkReferences, checkRequirementCoverage } from "./cv-tailoring-schema-validation";

type Output = {
  suggestions: Array<{
    targetPath: string;
    profileEvidenceRefs: string[];
    jobEvidenceRefs: string[];
    requirementIds: string[];
  }>;
  coveredRequirementIds: string[];
  gaps: Array<{ requirementId: string; jobEvidenceRefs: string[] }>;
};

export function validateCvTailoringResponse(
  output: Output,
  context: z.RefinementCtx,
  allowedTargetPaths: Set<string>,
  allowedProfileRefs: Set<string>,
  allowedJobRefs: Set<string>,
  allowedRequirementIds: Set<string>,
  requirementIds: string[],
) {
  output.suggestions.forEach((suggestion, index) => {
          if (!allowedTargetPaths.has(suggestion.targetPath)) {
            context.addIssue({
              code: "custom",
              path: ["suggestions", index, "targetPath"],
              message: "Unknown editable target path.",
            });
          }
          checkReferences(
            suggestion.profileEvidenceRefs,
            allowedProfileRefs,
            ["suggestions", index, "profileEvidenceRefs"],
            "profile evidence",
            context,
          );
          checkReferences(
            suggestion.jobEvidenceRefs,
            allowedJobRefs,
            ["suggestions", index, "jobEvidenceRefs"],
            "job evidence",
            context,
          );
          checkReferences(
            suggestion.requirementIds,
            allowedRequirementIds,
            ["suggestions", index, "requirementIds"],
            "requirement",
            context,
          );
        });
        checkReferences(
          output.coveredRequirementIds,
          allowedRequirementIds,
          ["coveredRequirementIds"],
          "requirement",
          context,
        );
        output.gaps.forEach((gap, index) => {
          if (!allowedRequirementIds.has(gap.requirementId)) {
            context.addIssue({
              code: "custom",
              path: ["gaps", index, "requirementId"],
              message: "Unknown requirement reference.",
            });
          }
          checkReferences(
            gap.jobEvidenceRefs,
            allowedJobRefs,
            ["gaps", index, "jobEvidenceRefs"],
            "job evidence",
            context,
          );
        });
        if (requirementIds.length === 0 && output.suggestions.length > 0) {
          context.addIssue({
            code: "custom",
            path: ["suggestions"],
            message:
              "Suggestions cannot be generated without an extracted job requirement to justify relevance.",
          });
        }
        checkRequirementCoverage(
          output.coveredRequirementIds,
          output.gaps.map((gap) => gap.requirementId),
          requirementIds,
          context,
        );
}
