import { requestJobPage } from "./request-job-page";
import { validatePublicJobUrl } from "./validate-public-job-url";

export async function fetchJobPage(value: string) {
  let target = await validatePublicJobUrl(value);
  for (let redirects = 0; redirects <= 3; redirects++) {
    const response = await requestJobPage(target.url, target.addresses);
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
