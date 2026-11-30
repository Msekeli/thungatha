import { describe, expect, it } from "vitest";
import {
  jobUnderstandingSchema,
  matchAssessmentInputSchema,
} from "@/thungatha-features/job-discovery/server/job-ai-schemas";
import {
  AssessmentUnavailableError,
  MATCH_CLASSIFICATION_POLICY_VERSION,
  validateAndClassifyAssessment,
} from "@/thungatha-features/job-discovery/server/job-ai-classification";

import { input, jobRefs, profileRefs, understanding } from "./job-ai-classification-fixtures";

describe("AI assessment classification policy", () => {
  it("derives Match from strong alignment without material gaps", () => {
      const result = validateAndClassifyAssessment(
        matchAssessmentInputSchema.parse(input),
        understanding,
        jobRefs,
        profileRefs,
      );
      expect(result.classification).toBe("match");
      expect(result.classificationPolicyVersion).toBe(
        MATCH_CLASSIFICATION_POLICY_VERSION,
      );
    });

  it("derives Relevant from strong alignment with material gaps", () => {
      const parsed = matchAssessmentInputSchema.parse({
        ...input,
        semanticAlignment: { ...input.semanticAlignment, materialGaps: true },
      });
      expect(
        validateAndClassifyAssessment(parsed, understanding, jobRefs, profileRefs)
          .classification,
      ).toBe("relevant");
    });

  it("derives Relevant from meaningful alignment", () => {
      const parsed = matchAssessmentInputSchema.parse({
        ...input,
        semanticAlignment: { ...input.semanticAlignment, level: "meaningful" },
      });
      expect(
        validateAndClassifyAssessment(parsed, understanding, jobRefs, profileRefs)
          .classification,
      ).toBe("relevant");
    });

  it("returns an unavailable state instead of a third classification when evidence is insufficient", () => {
      const parsed = matchAssessmentInputSchema.parse({
        ...input,
        semanticAlignment: {
          level: "insufficient",
          materialGaps: true,
          jobEvidenceRefs: ["job:segment:1"],
          profileEvidenceRefs: [],
        },
      });
      expect(() =>
        validateAndClassifyAssessment(
          parsed,
          understanding,
          jobRefs,
          profileRefs,
        ),
      ).toThrow(AssessmentUnavailableError);
    });
});
