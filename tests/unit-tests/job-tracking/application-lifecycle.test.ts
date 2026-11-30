import { describe, expect, it } from "vitest";
import type { ApplicationRecord } from "@/thungatha-features/job-tracking/types/application";
import {
  allowedApplicationTransitions,
  applyApplicationStatusChange,
  correctApplicationStatus,
} from "@/thungatha-features/job-tracking/server/application-lifecycle";

const record = (status: ApplicationRecord["status"]): ApplicationRecord => ({
  id: "app-1", company: "Acme", jobTitle: "Engineer",
  applicationDate: "2026-11-30", source: "External", url: "",
  status, statusHistory: [], notes: "", jobDescription: "Full advert",
});

describe("application lifecycle", () => {
  it("allows only documented forward transitions", () => {
    expect(allowedApplicationTransitions("Draft")).toEqual(["Submitted"]);
    expect(allowedApplicationTransitions("Offer")).toEqual([
      "Accepted", "Rejected", "Withdrawn",
    ]);
    expect(allowedApplicationTransitions("Rejected")).toEqual([]);
  });

  it("rejects skipped, backward and repeated transitions", () => {
    expect(applyApplicationStatusChange(record("Draft"), "Interview", "now", "1")).toBeNull();
    expect(applyApplicationStatusChange(record("Offer"), "Submitted", "now", "2")).toBeNull();
    expect(applyApplicationStatusChange(record("Interview"), "Interview", "now", "3")).toBeNull();
  });

  it("records a valid transition and clears terminal description content", () => {
    const result = applyApplicationStatusChange(record("Offer"), "Rejected", "now", "4");
    expect(result?.jobDescription).toBe("");
    expect(result?.statusHistory[0]).toMatchObject({
      fromStatus: "Offer", toStatus: "Rejected", eventType: "transition",
    });
  });

  it("requires a reason to correct a status and preserves the correction event", () => {
    const rejected = { ...record("Rejected"), jobDescription: "" };
    expect(correctApplicationStatus(rejected, "Interview", " ", "now", "5")).toBeNull();
    const result = correctApplicationStatus(rejected, "Interview", "Wrong outcome", "now", "6");
    expect(result?.jobDescription).toBe("");
    expect(result?.statusHistory[0]).toMatchObject({
      fromStatus: "Rejected", toStatus: "Interview",
      eventType: "correction", reason: "Wrong outcome",
    });
  });
});
