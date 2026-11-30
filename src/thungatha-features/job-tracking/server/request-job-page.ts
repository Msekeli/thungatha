import { request } from "node:https";
import type { PublicAddress } from "./validate-public-job-url";

type JobPageResponse = {
  status: number;
  location?: string;
  contentType: string;
  html: string;
};

export function requestJobPage(url: URL, addresses: PublicAddress[]) {
  return new Promise<JobPageResponse>((resolve, reject) => {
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
          if (
            options &&
            typeof options === "object" &&
            "all" in options &&
            options.all
          ) {
            callback(null, addresses);
          } else {
            callback(null, chosen.address, chosen.family);
          }
        },
      },
      (response) => {
        const chunks: Buffer[] = [];
        let size = 0;
        response.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > 1_500_000) {
            req.destroy(
                new Error("The job advert page is too large to process."),
              );
          } else {
            chunks.push(chunk);
          }
        });
        response.on("end", () => {
          resolve({
            status: response.statusCode ?? 500,
            location: response.headers.location,
            contentType: response.headers["content-type"] ?? "",
            html: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    req.on("timeout", () => {
      req.destroy(new Error("The job advert took too long to respond."));
    });
    req.on("error", reject);
    req.end();
  });
}
