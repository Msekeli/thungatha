const PNET_TITLE_PATTERN =
  /^([\s\S]*?)\s*-\s*Job with\s+([\s\S]+?)\s+in\s+([\s\S]+)$/i;

export function readPnetJobTitle(host: string, title: string) {
  if (!host.includes("pnet")) return null;
  const match = PNET_TITLE_PATTERN.exec(title);
  if (!match) return null;
  return {
    title: match[1].trim(),
    company: match[2].trim(),
    location: match[3].trim(),
  };
}
