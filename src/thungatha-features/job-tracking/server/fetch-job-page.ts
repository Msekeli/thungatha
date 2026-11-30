import { request } from "node:https";
import { validatePublicJobUrl, type PublicAddress } from "./validate-public-job-url";

function requestPage(url: URL, addresses: PublicAddress[]) {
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
  let target = await validatePublicJobUrl(value);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await requestPage(target.url, target.addresses);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      if (!response.location || redirects === 3) {
        throw new Error("The job advert redirected too many times.");
      }
      target = await validatePublicJobUrl(new URL(response.location, target.url).toString());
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
