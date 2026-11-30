import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { request } from "node:https";

type Address = { address: string; family: number };

function isPublicAddress(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return !(
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  return isIP(address) === 6 && /^[23]/i.test(address) && !/^2001:db8/i.test(address);
}

async function validatePublicUrl(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    (url.port && url.port !== "443") ||
    url.username ||
    url.password ||
    !url.hostname ||
    url.hostname.endsWith(".local") ||
    url.hostname === "localhost"
  ) {
    throw new Error("Use a public HTTPS job advert URL.");
  }
  const addresses: Address[] = isIP(url.hostname)
    ? [{ address: url.hostname, family: isIP(url.hostname) }]
    : await lookup(url.hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
    throw new Error("That website address is not publicly accessible.");
  }
  return { url, addresses };
}

function requestPage(url: URL, addresses: Address[]) {
  return new Promise<{ status: number; location?: string; contentType: string; html: string }>(
    (resolve, reject) => {
      const chosen = addresses[0];
      const req = request(
        url,
        {
          method: "GET",
          timeout: 10000,
          headers: {
            Accept: "text/html,application/xhtml+xml",
            "User-Agent": "ThungathaJobCapture/1.0",
          },
          lookup: (_hostname, options, callback) => {
            if (options && typeof options === "object" && "all" in options && options.all) {
              callback(null, addresses);
            } else {
              callback(null, chosen.address, chosen.family);
            }
          },
        },
        (response) => {
          const status = response.statusCode ?? 500;
          const location = response.headers.location;
          const contentType = response.headers["content-type"] ?? "";
          const chunks: Buffer[] = [];
          let size = 0;
          response.on("data", (chunk: Buffer) => {
            size += chunk.length;
            if (size > 1_500_000) {
              req.destroy(new Error("The job advert page is too large to process."));
            } else {
              chunks.push(chunk);
            }
          });
          response.on("end", () =>
            resolve({
              status,
              location,
              contentType,
              html: Buffer.concat(chunks).toString("utf8"),
            }),
          );
        },
      );
      req.on("timeout", () => req.destroy(new Error("The job advert took too long to respond.")));
      req.on("error", reject);
      req.end();
    },
  );
}

export async function fetchJobPage(value: string) {
  let target = await validatePublicUrl(value);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await requestPage(target.url, target.addresses);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      if (!response.location || redirects === 3) {
        throw new Error("The job advert redirected too many times.");
      }
      target = await validatePublicUrl(new URL(response.location, target.url).toString());
      continue;
    }
    if (response.status < 200 || response.status >= 300) {
      throw new Error("The job advert could not be retrieved.");
    }
    if (
      !response.contentType.includes("text/html") &&
      !response.contentType.includes("application/xhtml+xml")
    ) {
      throw new Error("This link does not point to an HTML job advert.");
    }
    return { html: response.html, url: target.url.toString() };
  }
  throw new Error("The job advert could not be retrieved.");
}
