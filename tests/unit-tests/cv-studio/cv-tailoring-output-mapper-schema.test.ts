import { describe, expect, it } from "vitest";
import { cvSuggestionSchema } from "@/thungatha-features/cv-studio/server/cv-studio-schema";
import { mapCvTailoringOutput } from "@/thungatha-features/cv-studio/server/map-cv-tailoring-output";
import {
  createEvidence,
  createSchema,
  jobEvidence,
  requirements,
} from "./cv-tailoring-test-fixtures";

describe("CV tailoring output mapper", (, () => {
  it("validates mapped suggestions with the persisted CV suggestion schema", () => {
      const evidence = createEvidence();
      const parsed = createSchema(evidence).validator.parse({
        suggestions: [
          {
            targetPath: "workExperience[work-1].description",
            originalText: "Built internal web applications.",
            proposedText: "  Built internal web applications using React.  ",
            reason:
              "  Connects existing application work to the stated React requirement.  ",
            profileEvidenceRefs: ["cv:workExperience[work-1].description"],
            requirementIds: ["req-react"],
            jobEvidenceRefs: ["job:description:0"],
          },
        ],
        coveredRequirementIds: ["req-react", "req-reviews"],
        gaps: [],
      });
      const mapped = mapCvTailoringOutput(
        parsed,
        evidence.profileEvidence,
        jobEvidence,
        evidence.editableTargets,
        requirements,
      );
      expect(cvSuggestionSchema.safeParse(mapped.suggestions[0]).success).toBe(
        true,
      );
      expect(mapped.suggestions[0].proposedText).toBe(
        "Built internal web applications using React.",
      );
      expect(mapped.suggestions[0].reason).toBe(
        "Connects existing application work to the stated React requirement.",
      );
    });
});
