import type { StructuredJob } from "./job-page-metadata";

export function jobLocationAddress(location: StructuredJob["jobLocation"]) {
  const value = Array.isArray(location) ? location[0] : location;
  return value?.address;
}
