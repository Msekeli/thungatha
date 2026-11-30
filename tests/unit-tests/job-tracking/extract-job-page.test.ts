import { describe, expect, it } from "vitest";
import {
  extractJobPage,
} from "@/thungatha-features/job-tracking/server/extract-job-page";

describe("job advert extraction", () => {
  it("extracts JobPosting data and normalizes its description", () => {
    const posting = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: "Junior - Intermediate FullStack Developer",
      description:
        "<p>Build <strong>React</strong> applications.</p>" +
        "<ul><li>Use PostgreSQL</li></ul>",
      hiringOrganization: {
        "@type": "Organization",
        name: "Elite Search & Selection",
      },
      jobLocation: {
        address: {
          addressLocality: "Century City",
          addressRegion: "Cape Town",
        },
      },
    };
    const html = `<html><head><title>Job advert | PNet</title>
      <script type="application/ld+json">${JSON.stringify(posting)}</script>
      </head><body></body></html>`;

    expect(
      extractJobPage(html, "https://www.pnet.co.za/jobs/123"),
    ).toMatchObject({
      title: "Junior - Intermediate FullStack Developer",
      company: "Elite Search & Selection",
      location: "Century City, Cape Town",
      source: "PNet",
      jobDescription: "Build React applications.\n• Use PostgreSQL",
    });
  });

  it("uses page metadata when structured job data is unavailable", () => {
    const html =
      '<html><head><meta property="og:title" content="Frontend Developer" />' +
      '<meta property="og:site_name" content="Example Careers" />' +
      '<meta name="description" content="Build web applications." />' +
      "</head></html>";

    expect(
      extractJobPage(html, "https://careers.example.com/jobs/1"),
    ).toMatchObject({
      title: "Frontend Developer",
      company: "Example Careers",
      source: "Company website",
      jobDescription: "Build web applications.",
    });
  });

  it("uses PNet page title when structured data is absent", () => {
    const html = `<html><head><title>
      Junior - Intermediate FullStack Developer - Job with Elite Search &amp; Selection\n      in Century City
      </title></head><body>
      <div class="job-description">
        <p>Build <strong>React</strong> apps.</p>
        <ul><li>Use NestJS</li></ul>
      </div>
      </body></html>`;

    expect(
      extractJobPage(html, "https://www.pnet.co.za/jobs/4313921"),
    ).toMatchObject({
      title: "Junior - Intermediate FullStack Developer",
      company: "Elite Search & Selection",
      location: "Century City",
      source: "PNet",
      jobDescription: "Build React apps.\n• Use NestJS",
    });
  });
});
