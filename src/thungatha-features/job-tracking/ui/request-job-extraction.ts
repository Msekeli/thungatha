import type { ExtractedJob } from "./record-application-form";

export async function requestJobExtraction(url: string): Promise<ExtractedJob> {
  const response = await fetch("/api/applications/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error ?? "Could not extract this advert.");
  }
  return result as ExtractedJob;
}
