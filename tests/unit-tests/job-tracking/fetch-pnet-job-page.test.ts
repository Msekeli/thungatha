import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPnetJobPage } from "@/thungatha-features/job-tracking/server/fetch-pnet-job-page";

describe("fetchPnetJobPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("converts Reader output into an HTML document for the shared extractor", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            title:
              "Junior - Intermediate FullStack Developer - Job with Elite Search & Selection in Century City",
            content: "Build React applications.\n\n- Use NestJS",
            url: "https://www.pnet.co.za/jobs/4313921",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchPnetJobPage(
      new URL("https://www.pnet.co.za/jobs/4313921"),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://r.jina.ai/https://www.pnet.co.za/jobs/4313921",
      expect.objectContaining({
        headers: { Accept: "application/json", "X-Respond-With": "html" },
        cache: "no-store",
      }),
    );
    expect(result.html).toContain("<title>");
    expect(result.html).toContain("Junior - Intermediate FullStack Developer");
    expect(result.html).toContain("<article>Build React applications.</article>");
    expect(result.url).toBe("https://www.pnet.co.za/jobs/4313921");
  });

  it("rejects incomplete reader responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ data: { title: "Job title" } }), {
          status: 200,
        }),
      ),
    );

    await expect(
      fetchPnetJobPage(new URL("https://www.pnet.co.za/jobs/4313921")),
    ).rejects.toThrow("PNet returned an incomplete job advert.");
  });
});
