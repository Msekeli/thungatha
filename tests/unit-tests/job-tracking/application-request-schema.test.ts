import { describe, expect, it } from "vitest";
import {
  changeApplicationStatusSchema,
  createApplicationSchema,
  updateApplicationDetailsSchema,
} from "@/thungatha-features/job-tracking/server/application-request-schema";

const valid = {
  company: "Acme", jobTitle: "Engineer", applicationDate: "2026-11-30",
  sourceKind: "external", sourceLabel: "Company website", status: "Submitted",
};

describe("application request contracts", () => {
  it("accepts a confirmed external application", () => {
    expect(createApplicationSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a Discovery job reference for Discovery-origin applications", () => {
    expect(createApplicationSchema.safeParse({ ...valid, sourceKind: "discovery" }).success).toBe(false);
  });

  it("requires submitted CV ID and version number together", () => {
    expect(createApplicationSchema.safeParse({ ...valid, cvVersionId: "4b7f6d26-1a5e-4d4e-8c29-8a9c4a90b2c1" }).success).toBe(false);
  });

  it("accepts corrections only when a reason is supplied", () => {
    expect(changeApplicationStatusSchema.safeParse({ status: "Interview" }).success).toBe(true);
    expect(changeApplicationStatusSchema.safeParse({ status: "Interview", correctionReason: " " }).success).toBe(false);
    expect(changeApplicationStatusSchema.safeParse({ status: "Interview", correctionReason: "Wrong entry" }).success).toBe(true);
  });

  it("validates partial notes and next-action updates", () => {
    expect(updateApplicationDetailsSchema.safeParse({ notes: "Recruiter called" }).success).toBe(true);
    expect(updateApplicationDetailsSchema.safeParse({ nextAction: "Follow up", nextActionDate: "2026-12-02" }).success).toBe(true);
    expect(updateApplicationDetailsSchema.safeParse({ nextActionDate: "" }).success).toBe(false);
    expect(updateApplicationDetailsSchema.safeParse({}).success).toBe(false);
    expect(updateApplicationDetailsSchema.safeParse({ ownerId: "other-user" }).success).toBe(false);
  });

  it("rejects unsupported initial statuses and unknown properties", () => {
    expect(createApplicationSchema.safeParse({ ...valid, status: "Offer" }).success).toBe(false);
    expect(createApplicationSchema.safeParse({ ...valid, ownerId: "other-user" }).success).toBe(false);
  });
});
