export function readPnetJobTitle(host: string, title: string) {
  if (!host.includes("pnet")) return null;
  const match =
    /^([\\s\\S]*?)\\s*-\\s*Job with\\s+([\\s\\S]+?)\\s+in\\s+([\\s\\S]+)$/i.exec(
      title,
    );
  if (!match) return null;
  return { title: match[1], company: match[2], location: match[3] };
}
