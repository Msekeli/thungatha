import type { CvSuggestion } from "./cv-studio-schema";
import type { TailoringEvidenceMap } from "./cv-tailoring-evidence-map";

export function buildTailoringSuggestionEvidence(
  item: { profileEvidenceRefs: string[]; jobEvidenceRefs: string[] },
  evidenceMap: TailoringEvidenceMap,
) {
  const evidenceRefs = [...item.profileEvidenceRefs, ...item.jobEvidenceRefs];
    return cvSuggestionSchema.parse({
      id: crypto.randomUUID(),
      targetPath: item.targetPath,
      originalText: item.originalText,
      proposedText: item.proposedText,
      reason: item.reason,
      evidenceRefs,
      evidence: evidenceRefs.map((ref) => {
        const evidence = evidenceMap.get(ref);
        if (!evidence)
          throw new Error("AI returned an unknown evidence reference.");
        return { ref, ...evidence };
      }),
      decision: "pending",
    });
  return { evidenceRefs, evidence };
}
