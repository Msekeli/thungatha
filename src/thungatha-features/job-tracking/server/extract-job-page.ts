import { parse } from "parse5";
import { jobDescriptionToText } from "@/lib/text/job-description";
import { readStructuredJob } from "./read-structured-job";
import { readPnetJobTitle } from "./read-pnet-job-title";
import {
  findNode,
  metaContent,
  nodeText,
  type JobPageNode,
  type StructuredJob,
} from "./job-page-metadata";

export function extractJobPage(html: string, sourceUrl: string) {
  const root = parse(html) as unknown as JobPageNode;
  const structured: StructuredJob | undefined = readStructuredJob(root);
  const documentTitle = nodeText(
    findNode(root, (node) => node.tagName === "title") ?? { nodeName: "" },
  );
  const rawTitle =
    structured?.title || metaContent(root, "og:title") || documentTitle;
  const host = new URL(sourceUrl).hostname.replace(/^www\./, "");
  const pnetTitle = host.includes("pnet")
    ? /^(.*?)\s*-\s*Job with\s+(.+?)\s+in\s+(.+)$/i.exec(documentTitle)
    : null;
  const title = structured?.title || pnetTitle?.[1] || rawTitle;
  const descriptionNode =
    findNode(
      root,
      (node) =>
        node.tagName === "div" &&
        Boolean(
          node.attrs?.some(
            (attribute) =>
              attribute.name === "class" &&
              /job-description|description-content/i.test(attribute.value),
          ),
        ),
    ) ||
    findNode(root, (node) => node.tagName === "article") ||
    findNode(root, (node) => node.tagName === "main");
  const description =
    structured?.description ||
    (descriptionNode ? nodeText(descriptionNode) : "") ||
    metaContent(root, "og:description") ||
    metaContent(root, "description") ||
    "";
  const locationValue = Array.isArray(structured?.jobLocation)
    ? structured.jobLocation[0]
    : structured?.jobLocation;
  const location = locationValue?.address;
  const company =
    structured?.hiringOrganization?.name ||
    metaContent(root, "author") ||
    pnetTitle?.company ||
    (host.includes("pnet") || host.includes("linkedin")
      ? ""
      : metaContent(root, "og:site_name") || "");

  return {
    title: jobDescriptionToText(title)
      .replace(/\s*[|–-]\s*(PNet|Careers|Jobs).*$/i, "")
      .slice(0, 200),
    company,
    location:
      [location?.addressLocality, location?.addressRegion]
        .filter(Boolean)
        .join(", ") ||
      pnetTitle?.location ||
      "",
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
