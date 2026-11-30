import { parse } from "parse5";
import { jobDescriptionToText } from "@/lib/text/job-description";

type Node = {
  nodeName: string;
  tagName?: string;
  value?: string;
  attrs?: { name: string; value: string }[];
  childNodes?: Node[];
};
type JobData = {
  title?: string;
  description?: string;
  hiringOrganization?: { name?: string };
  jobLocation?:
    | { address?: { addressLocality?: string; addressRegion?: string } }[]
    | { address?: { addressLocality?: string; addressRegion?: string } };
  identifier?: { value?: string };
};

function text(node: Node): string {
  return node.nodeName === "#text"
    ? node.value ?? ""
    : (node.childNodes ?? []).map(text).join(" ");
}

function find(node: Node, predicate: (item: Node) => boolean): Node | undefined {
  if (predicate(node)) return node;
  for (const child of node.childNodes ?? []) {
    const result = find(child, predicate);
    if (result) return result;
  }
}

function meta(root: Node, key: string) {
  const node = find(
    root,
    (item) =>
      item.tagName === "meta" &&
      item.attrs?.some(
        (attribute) =>
          ["property", "name"].includes(attribute.name) &&
          attribute.value.toLowerCase() === key,
      ),
  );
  return node?.attrs?.find((attribute) => attribute.name === "content")?.value;
}

function jobPosting(value: unknown): JobData | undefined {
  if (!value || typeof value !== "object") return;
  const item = value as Record<string, unknown>;
  const types = Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]];
  if (types.includes("JobPosting")) return item as JobData;
  if (Array.isArray(item["@graph"])) {
    for (const entry of item["@graph"]) {
      const result = jobPosting(entry);
      if (result) return result;
    }
  }
}

export function extractJobPage(html: string, sourceUrl: string) {
  const root = parse(html) as unknown as Node;
  const scripts: Node[] = [];
  const collect = (node: Node) => {
    if (
      node.tagName === "script" &&
      node.attrs?.some(
        (attribute) => attribute.name === "type" && attribute.value.includes("ld+json"),
      )
    ) {
      scripts.push(node);
    }
    for (const child of node.childNodes ?? []) collect(child);
  };
  collect(root);

  let structured: JobData | undefined;
  for (const script of scripts) {
    try {
      structured ??= jobPosting(JSON.parse(text(script)));
    } catch {
      // Ignore malformed page metadata.
    }
  }

  const title =
    structured?.title ||
    meta(root, "og:title") ||
    text(find(root, (node) => node.tagName === "title") ?? { nodeName: "" });
  const descriptionNode = find(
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
    meta(root, "og:description") ||
    meta(root, "description") ||
    (descriptionNode ? text(descriptionNode) : "");
  const locationValue = Array.isArray(structured?.jobLocation)
    ? structured.jobLocation[0]
    : structured?.jobLocation;
  const location = locationValue?.address;
  const host = new URL(sourceUrl).hostname.replace(/^www\./, "");
  const company =
    structured?.hiringOrganization?.name ||
    meta(root, "author") ||
    (host.includes("pnet") || host.includes("linkedin") ? "" : meta(root, "og:site_name") || "");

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
