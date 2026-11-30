import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

function isPublicAddress(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)));
  }
  return isIP(address) === 6 && /^[23]/i.test(address) && !/^2001:db8/i.test(address);
}

async function validatePublicUrl(value: string) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password ||
      !url.hostname || url.hostname.endsWith(".local") ||
      url.hostname === "localhost") throw new Error("Use a public HTTPS job advert URL.");
  const addresses = isIP(url.hostname)
    ? [{ address: url.hostname }]
    : await lookup(url.hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
    throw new Error("That website address is not publicly accessible.");
  }
  return url;
}

export async function fetchJobPage(value: string) {
  let url = await validatePublicUrl(value);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await fetch(url, {
      redirect: "manual", signal: AbortSignal.timeout(10000),
      headers: { Accept: "text/html,application/xhtml+xml", "User-Agent": "ThungathaJobCapture/1.0" },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location || redirects === 3) throw new Error("The job advert redirected too many times.");
      url = await validatePublicUrl(new URL(location, url).toString());
      continue;
    }
    if (!response.ok) throw new Error("The job advert could not be retrieved.");
    if (!response.headers.get("content-type")?.includes("text/html")) {
      throw new Error("This link does not point to an HTML job advert.");
    }
    const html = await response.text();
    if (html.length > 1_500_000) throw new Error("The job advert page is too large to process.");
    return { html, url: url.toString() };
  }
  throw new Error("The job advert could not be retrieved.");
}
