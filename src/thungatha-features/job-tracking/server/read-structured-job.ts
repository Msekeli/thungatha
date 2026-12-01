import { nodeText, type JobPageNode } from "./job-page-metadata";
import { findJobPosting } from "./find-job-posting";

export function readStructuredJob(root: JobPageNode) {
  const scripts: JobPageNode[] = [];
  const collect = (node: JobPageNode) => {
    if (
      node.tagName === "script" &&
      node.attrs?.some(
        (attribute) =>
          attribute.name === "type" && attribute.value.includes("ld+json"),
      )
    ) {
      scripts.push(node);
    }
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
