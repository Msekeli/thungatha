import { jobDescriptionToText } from "@/lib/text/job-description";
export { jobDescriptionToText } from "@/lib/text/job-description";

const HTML_TAG = /<\/?[a-z][^>]*>/i;

export function sourceSegments(description: string) {
  const isHtml = HTML_TAG.test(description);
  const text = jobDescriptionToText(description);
  const blocks = text.split(/\n+/);
  const segments = isHtml
    ? blocks
    : blocks.flatMap((block) => block.split(/(?<=[.!?;])\s+/));

  return segments
    .map((part) => part.replace(/^[•▪◦*-]\s*/, "").replace(/\s+/g, " ").trim())
    .filter((part) => part.length > 0);
}
