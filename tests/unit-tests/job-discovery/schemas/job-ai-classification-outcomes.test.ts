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
  it("rejects omitted or reclassified extracted requirements", () => {
      const omitted = matchAssessmentInputSchema.parse({
        ...input,
        requirements: [],
      });
      expect(() =>
        validateAndClassifyAssessment(
          omitted,
          understanding,
          jobRefs,
          profileRefs,
        ),
      ).toThrow(/omitted/);
      const wrongImportance = matchAssessmentInputSchema.parse({
        ...input,
        requirements: [{ ...input.requirements[0], importance: "mandatory" }],
      });
      expect(() =>
        validateAndClassifyAssessment(
          wrongImportance,
          understanding,
          jobRefs,
          profileRefs,
        ),
      ).toThrow(/do not match/);
    });

  it("rejects changed requirement wording", () => {
      const changed = matchAssessmentInputSchema.parse({
        ...input,
        requirements: [
          { ...input.requirements[0], requirement: "Develop applications" },
        ],
      });
      expect(() =>
        validateAndClassifyAssessment(
          changed,
          understanding,
          jobRefs,
          profileRefs,
        ),
      ).toThrow(/changed the extracted wording/);
    });

  it("prevents Match when contradictory requirement evidence exists", () => {
      const parsed = matchAssessmentInputSchema.parse({
        ...input,
        requirements: [{ ...input.requirements[0], assessment: "contradictory" }],
      });
      expect(
        validateAndClassifyAssessment(parsed, understanding, jobRefs, profileRefs)
          .classification,
      ).toBe("relevant");
    });
});
