import { describe, expect, it } from "vitest";
import { validatePublicJobUrl } from "@/thungatha-features/job-tracking/server/validate-public-job-url";

describe("public job advert URL validation", () => {
  it("rejects non-HTTPS URLs", async () => {
    await expect(
      validatePublicJobUrl("http://example.com/job"),
    ).rejects.toThrow("Use a public HTTPS job advert URL.");
  });

  it("rejects localhost before attempting DNS resolution", async () => {
    await expect(
      validatePublicJobUrl("https://localhost/job"),
    ).rejects.toThrow("Use a public HTTPS job advert URL.");
  });

  it("rejects non-standard ports", async () => {
    await expect(
      validatePublicJobUrl("https://example.com:8443/job"),
    ).rejects.toThrow("Use a public HTTPS job advert URL.");
  });
});
