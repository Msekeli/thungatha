import type { TailoringEvidenceMap } from "./cv-tailoring-evidence-map";

export function buildTailoringSuggestionEvidence(
  item: { profileEvidenceRefs: string[]; jobEvidenceRefs: string[] },
  evidenceMap: TailoringEvidenceMap,
) {
  const evidenceRefs = [...item.profileEvidenceRefs, ...item.jobEvidenceRefs];
  const evidence = evidenceRefs.map((ref) => {
    const itemEvidence = evidenceMap.get(ref);
    if (!itemEvidence) {
      throw new Error("AI returned an unknown evidence reference.");
    }
    return { ref, ...itemEvidence };
  });
  return { evidenceRefs, evidence };
}
