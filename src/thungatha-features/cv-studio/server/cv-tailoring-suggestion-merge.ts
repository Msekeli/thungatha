import { z } from "zod";
import { cvSuggestionSchema, type CvSuggestion } from "./cv-studio-schema";
import type { CvTailoringRequest } from "./cv-tailoring-request-schema";

export function mergeCvTailoringSuggestions(
  suggestions: CvSuggestion[],
  generated: CvSuggestion[],
  input: CvTailoringRequest,
) {
  const existing = z.array(cvSuggestionSchema).max(200).parse(suggestions);
  const prefix =
    input.section === "workExperience"
      ? `workExperience[${input.experienceSourceId}].`
      : null;
  const isTargeted = (path: string) =>
    input.section === "professionalSummary"
      ? path === "professionalSummary"
      : Boolean(prefix && path.startsWith(prefix));
  return [
    ...existing.filter(
      (item) => !isTargeted(item.targetPath) || item.decision !== "pending",
    ),
    ...generated,
  ];
}
