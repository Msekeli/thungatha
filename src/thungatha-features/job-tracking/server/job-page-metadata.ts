export type JobPageNode = {
  nodeName: string;
  tagName?: string;
  value?: string;
  attrs?: { name: string; value: string }[];
  childNodes?: JobPageNode[];
};
type JobAddress = {
  addressLocality?: string;
  addressRegion?: string;
};
type JobLocation = {
  address?: JobAddress;
};

export type StructuredJob = {
  title?: string;
  description?: string;
  hiringOrganization?: { name?: string };
  jobLocation?: JobLocation[] | JobLocation;
  identifier?: { value?: string };
};

const BLOCK_TAGS = new Set([
  "article",
  "div",
  "li",
  "main",
  "ol",
  "p",
  "section",
  "ul",
]);

export function nodeText(node: JobPageNode): string {
  if (node.nodeName === "#text") return node.value ?? "";
  const separator = node.tagName === "li" ? "\n• " : " ";
  const content = (node.childNodes ?? []).map(nodeText).join(separator);
  return node.tagName && BLOCK_TAGS.has(node.tagName)
    ? `\n${content}\n`
    : content;
}

export function findNode(
  node: JobPageNode,
  predicate: (item: JobPageNode) => boolean,
): JobPageNode | undefined {
  if (predicate(node)) return node;
  for (const child of node.childNodes ?? []) {
    const result = findNode(child, predicate);
    if (result) return result;
  }
}

export function metaContent(root: JobPageNode, key: string) {
  const node = findNode(
    root,
    (item) =>
      item.tagName === "meta" &&
      Boolean(
        item.attrs?.some(
          (attribute) =>
            ["property", "name"].includes(attribute.name) &&
            attribute.value.toLowerCase() === key,
        ),
      ),
  );
  return node?.attrs?.find((attribute) => attribute.name === "content")?.value;
}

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

export function jobLocationAddress(location: StructuredJob["jobLocation"]) {
  const value = Array.isArray(location) ? location[0] : location;
  return value?.address;
}
