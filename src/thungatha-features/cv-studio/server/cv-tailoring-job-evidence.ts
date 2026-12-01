import type { JobUnderstanding } from "@/thungatha-features/job-discovery/server/job-ai-schemas";
import type { CvEvidence } from "./cv-tailoring-service-types";

export function selectJobEvidence(
  evidence: CvEvidence,
  requirements: JobUnderstanding["requirements"],
  maxCharacters = 2_000,
) {
  const byId = new Map(evidence.map((item) => [item.id, item]));
  const refs = [
    ...new Set(requirements.flatMap((item) => item.sourceEvidenceRefs)),
  ].filter((ref) => byId.has(ref));
  if (!refs.length || maxCharacters <= 0) return [];

  const budget = Math.max(
    24,
    Math.min(240, Math.floor(maxCharacters / refs.length)),
  );
  const selected: CvEvidence = [];
  let used = 0;
  for (const ref of refs) {
    const remaining = maxCharacters - used;
    const contentBudget = Math.min(budget, remaining - ref.length - 1);
    if (contentBudget <= 0) break;
    const item = byId.get(ref);
    const content = item?.content.slice(0, contentBudget).trimEnd();
    if (!item || !content) continue;
    selected.push({ id: item.id, content });
    used += item.id.length + content.length;
  }
  return selected;
}
