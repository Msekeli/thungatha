import type { JobUnderstanding } from "@/thungatha-features/job-discovery/server/job-ai-schemas";
import type { CvEvidence } from "./cv-tailoring-service-types";
import { evidenceTerms } from "./cv-tailoring-evidence-terms";

export function selectSummaryEvidence(
  evidence: CvEvidence,
  requirements: JobUnderstanding["requirements"],
  maxCharacters = 7_500,
) {
  const terms = evidenceTerms(
    requirements.map((item) => item.statement).join(" "),
  );
  const ranked = evidence
    .map((item, index) => {
      let score = 0;
      for (const term of evidenceTerms(item.content))
        if (terms.has(term)) score++;
      if (item.id === "cv:professionalSummary") score += 3;
      if (item.id === "cv:headline") score += 2;
      if (item.id.startsWith("cv:technicalSkills")) score++;
      return { item, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const selected: CvEvidence = [];
  let used = 0;
  for (const { item } of ranked) {
    if (selected.length >= 24 || used >= maxCharacters) break;
    const content = item.content
      .slice(0, Math.min(700, maxCharacters - used))
      .trimEnd();
    if (!content) continue;
    selected.push({ id: item.id, content });
    used += item.id.length + content.length;
  }
  return selected;
}
