export type TailoringSuggestionInput = {
  targetPath: string;
  originalText: string | null;
  proposedText: string;
  reason: string;
  profileEvidenceRefs: string[];
  requirementIds: string[];
  jobEvidenceRefs: string[];
};

export type TailoringRequirement = {
  id: string;
  statement: string;
  sourceEvidenceRefs?: string[];
};
