import type { CvContent } from "./cv-studio-schema";

export function getCvExperienceSource(
  masterContent: CvContent,
  draftContent: CvContent,
  experienceSourceId: string,
) {
  const source = masterContent.workExperience.find(
      (item) => item.sourceId === experienceSourceId,
    );
    const draft = draftContent.workExperience.find(
      (item) => item.sourceId === experienceSourceId,
    );
    if (!source || !draft) {
      throw new Error(
        "The selected work experience could not be found in this CV.",
      );
    }
  return { source, draft };
}
