import { jobDescriptionToText } from "@/lib/text/job-description";

type ReaderResponse = {
  data?: {
    title?: string;
    content?: string;
    url?: string;
  };
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function fetchPnetJobPage(url: URL) {
  const endpoint = "https://r.jina.ai/" + url.toString();
  const response = await fetch(endpoint, {
    headers: { Accept: "application/json", "X-Respond-With": "html" },
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("PNet could not provide this job advert to the reader service.");
  }
  const result = (await response.json()) as ReaderResponse;
  const title = result.data?.title?.trim();
  const content = result.data?.content?.trim();
  if (!title || !content) {
    throw new Error("PNet returned an incomplete job advert.");
  }
  const description = jobDescriptionToText(content);
  if (!description) {
    throw new Error("No readable job description was found on this PNet advert.");
  }
  const html = /<html[\s>]/i.test(content)
    ? content
    : "<html><head><title>" +
      escapeHtml(title) +
      "</title></head><body><main><article>" +
      escapeHtml(description) +
      "</article></main></body></html>";
  return { html, url: result.data?.url || url.toString() };
}
