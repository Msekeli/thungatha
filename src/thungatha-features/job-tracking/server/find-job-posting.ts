import type { StructuredJob } from "./job-page-metadata";

export function findJobPosting(value: unknown): StructuredJob | undefined {
  if (!value || typeof value !== "object") return;
  const item = value as Record<string, unknown>;
  const types = Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]];
  if (types.includes("JobPosting")) return item as StructuredJob;
  if (Array.isArray(item["@graph"])) {
    for (const entry of item["@graph"]) {
      const result = findJobPosting(entry);
      if (result) return result;
    }
  }
}
