export type JobPageNode = {
  nodeName: string;
  tagName?: string;
  value?: string;
  attrs?: { name: string; value: string }[];
  childNodes?: JobPageNode[];
};
export type StructuredJob = {
  title?: string;
  description?: string;
  hiringOrganization?: { name?: string };
  jobLocation?:
    | { address?: { addressLocality?: string; addressRegion?: string } }[]
    | { address?: { addressLocality?: string; addressRegion?: string } };
  identifier?: { value?: string };
};

export function nodeText(node: JobPageNode): string {
  return node.nodeName === "#text"
    ? node.value ?? ""
    : (node.childNodes ?? []).map(nodeText).join(" ");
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
