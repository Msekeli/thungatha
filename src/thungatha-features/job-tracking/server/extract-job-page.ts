import { parse } from "parse5";
import { jobDescriptionToText } from "@/lib/text/job-description";
import {
  findJobPosting,
  findNode,
  metaContent,
  nodeText,
  type JobPageNode,
  type StructuredJob,
} from "./job-page-metadata";

function structuredJob(root: JobPageNode) {
  const scripts: JobPageNode[] = [];
  const collect = (node: JobPageNode) => {
    if (
      node.tagName === "script" &&
      node.attrs?.some(
        (attribute) => attribute.name === "type" && attribute.value.includes("ld+json"),
      )
    ) scripts.push(node);
    for (const child of node.childNodes ?? []) collect(child);
  };
  collect(root);
  for (const script of scripts) {
    try {
      const result = findJobPosting(JSON.parse(nodeText(script)));
      if (result) return result;
    } catch {
      // Ignore malformed page metadata.
    }
  }
}

export function extractJobPage(html: string, sourceUrl: string) {
  const root = parse(html) as unknown as JobPageNode;
  const structured: StructuredJob | undefined = structuredJob(root);
  const title =
    structured?.title ||
    metaContent(root, "og:title") ||
    nodeText(findNode(root, (node) => node.tagName === "title") ?? { nodeName: "" });
  const descriptionNode = findNode(
    root,
    (node) =>
      node.tagName === "article" ||
      node.tagName === "main" ||
      (node.tagName === "div" &&
        node.attrs?.some(
          (attribute) =>
            attribute.name === "class" &&
            /job-description|description-content/i.test(attribute.value),
        )),
  );
  const description =
    structured?.description ||
    metaContent(root, "og:description") ||
    metaContent(root, "description") ||
    (descriptionNode ? nodeText(descriptionNode) : "");
  const locationValue = Array.isArray(structured?.jobLocation)
    ? structured.jobLocation[0]
    : structured?.jobLocation;
  const location = locationValue?.address;
  const host = new URL(sourceUrl).hostname.replace(/^www\./, "");
  const company =
    structured?.hiringOrganization?.name ||
    metaContent(root, "author") ||
    (host.includes("pnet") || host.includes("linkedin")
      ? ""
      : metaContent(root, "og:site_name") || "");

  return {
    title: jobDescriptionToText(title)
      .replace(/\s*[|–-]\s*(PNet|Careers|Jobs).*$/i, "")
      .slice(0, 200),
    company,
    location: [location?.addressLocality, location?.addressRegion].filter(Boolean).join(", "),
    source: host.includes("pnet")
      ? "PNet"
      : host.includes("linkedin")
        ? "LinkedIn"
        : host.includes("career")
          ? "Company website"
          : "Other",
    url: sourceUrl,
    jobDescription: jobDescriptionToText(description).slice(0, 50000),
    requisitionReference: structured?.identifier?.value || "",
  };
}
