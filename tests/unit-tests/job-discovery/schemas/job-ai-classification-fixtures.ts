import { jobUnderstandingSchema } from "@/thungatha-features/job-discovery/server/job-ai-schemas";

export const jobRefs = new Set(["job:segment:1"]);
export const profileRefs = new Set(["profile:skills[0].name"]);
export const understanding = jobUnderstandingSchema.parse({
  summary: "Role",
  responsibilities: [],
  capabilities: [],
  requirements: [
    {
      id: "r1",
      statement: "Build software",
      category: "skill",
      importance: "preferred",
      sourceEvidenceRefs: ["job:segment:1"],
    },
  ],
  coverage: "complete",
});
export const input = {
  semanticAlignment: {
    level: "strong" as const,
    materialGaps: false,
    jobEvidenceRefs: ["job:segment:1"],
    profileEvidenceRefs: ["profile:skills[0].name"],
  },
  summary: "The candidate's confirmed evidence aligns with the central work.",
  alignmentExplanation:
    "The supplied evidence supports the responsibilities described.",
  requirements: [
    {
      id: "r1",
      requirement: "Build software",
      importance: "preferred" as const,
      assessment: "supported" as const,
      explanation: "Confirmed software development evidence.",
      jobEvidenceRefs: ["job:segment:1"],
      profileEvidenceRefs: ["profile:skills[0].name"],
    },
  ],
  gaps: [],
};

