import { parseFragment } from "parse5";
import { decodeJobCharacterReferences } from "./job-description-entities";

type HtmlNode = {
  nodeName: string;
  tagName?: string;
  value?: string;
  childNodes?: HtmlNode[];
};

const BLOCK_TAGS = new Set([
  "address",
  "article",
  "blockquote",
  "dd",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "main",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
]);
const IGNORED_TAGS = new Set(["script", "style", "template", "noscript"]);

const BLOCK_TAGS = new Set([
  "address", "article", "blockquote", "dd", "div", "dl", "dt", "fieldset",
  "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5",
  "h6", "header", "hr", "li", "main", "ol", "p", "pre", "section", "table",
  "tbody", "td", "tfoot", "th", "thead", "tr", "ul",
]);
const IGNORED_TAGS = new Set(["script", "style", "template", "noscript"]);

function normalizeText(value: string) {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/[\t\f\v ]+/g, " ")
    .replace(/ *\n+ */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Produces the canonical readable representation of a job description.
 * parse5 decodes named, decimal and hexadecimal character references while
 * preserving block boundaries and preventing markup from leaking into text.
 */
export function jobDescriptionToText(description: string) {
  const root = parseFragment(description) as unknown as HtmlNode;
  const output: string[] = [];

  function visit(node: HtmlNode) {
    const tag = node.tagName?.toLowerCase();
    if (tag && IGNORED_TAGS.has(tag)) return;
    if (node.nodeName === "#text") {
      if (node.value) output.push(decodeJobCharacterReferences(node.value));
      return;
    }
    if (tag === "br" || tag === "hr") {
      output.push("\n");
      return;
    }
    if (tag === "li") output.push("\n• ");
    else if (tag && BLOCK_TAGS.has(tag)) output.push("\n");
    for (const child of node.childNodes ?? []) visit(child);
    if (tag && BLOCK_TAGS.has(tag)) output.push("\n");
  }

  visit(root);
  return normalizeText(output.join(""));
}


