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
  it("rejects a reference outside the supplied evidence", () => {
      const parsed = matchAssessmentInputSchema.parse(input);
      expect(() =>
        validateAndClassifyAssessment(parsed, understanding, jobRefs, new Set()),
      ).toThrow(/outside the supplied/);
    });

  it("rejects supported requirements without Profile evidence", () => {
      expect(
        matchAssessmentInputSchema.safeParse({
          ...input,
          requirements: [{ ...input.requirements[0], profileEvidenceRefs: [] }],
        }).success,
      ).toBe(false);
    });

  it("prevents Match when a mandatory requirement is not demonstrated", () => {
      const mandatory = jobUnderstandingSchema.parse({
        ...understanding,
        requirements: [
          { ...understanding.requirements[0], importance: "mandatory" },
        ],
      });
      const parsed = matchAssessmentInputSchema.parse({
        ...input,
        requirements: [
          {
            ...input.requirements[0],
            importance: "mandatory",
            assessment: "not_demonstrated",
            profileEvidenceRefs: [],
          },
        ],
      });
      expect(
        validateAndClassifyAssessment(parsed, mandatory, jobRefs, profileRefs)
          .classification,
      ).toBe("relevant");
    });

  it("rejects duplicate identifiers in extracted requirements", () => {
      const duplicated = jobUnderstandingSchema.parse({
        ...understanding,
        requirements: [
          ...understanding.requirements,
          ...understanding.requirements,
        ],
      });
      const parsed = matchAssessmentInputSchema.parse({
        ...input,
        requirements: [input.requirements[0], input.requirements[0]],
      });
      expect(() =>
        validateAndClassifyAssessment(parsed, duplicated, jobRefs, profileRefs),
      ).toThrow(/duplicate identifiers/);
    });
});
