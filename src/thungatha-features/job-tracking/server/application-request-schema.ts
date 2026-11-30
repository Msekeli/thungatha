import { z } from "zod";

const optionalUrl = z.string().url().max(2000).nullable().optional();
export const createApplicationSchema = z.object({
  company: z.string().trim().min(1).max(200),
  jobTitle: z.string().trim().min(1).max(200),
  requisitionReference: z.string().trim().max(100).nullable().optional(),
  applicationDate: z.string().date(),
  sourceKind: z.enum(["discovery", "external"]),
  sourceLabel: z.string().trim().min(1).max(100),
  sourceUrl: optionalUrl,
  discoveryJobId: z.string().uuid().nullable().optional(),
  cvVersionId: z.string().uuid().nullable().optional(),
  cvVersionNumber: z.number().int().positive().nullable().optional(),
  submittedMaterials: z.record(z.string(), z.unknown()).default({}),
  status: z.enum(["Draft", "Submitted"]),
  notes: z.string().max(10000).default(""),
  jobDescriptionSnapshot: z.string().max(50000).default(""),
  nextAction: z.string().trim().max(500).nullable().optional(),
  nextActionDate: z.string().date().nullable().optional(),
}).strict().superRefine((value, context) => {
  if (value.sourceKind === "discovery" && !value.discoveryJobId) {
    context.addIssue({ code: "custom", path: ["discoveryJobId"], message: "Discovery applications require a job reference." });
  }
  if (value.sourceKind === "external" && value.discoveryJobId) {
    context.addIssue({ code: "custom", path: ["discoveryJobId"], message: "External applications cannot reference a Discovery job." });
  }
  if (Boolean(value.cvVersionId) !== Boolean(value.cvVersionNumber)) {
    context.addIssue({ code: "custom", path: ["cvVersionId"], message: "CV version ID and number must be supplied together." });
  }
});

export const updateApplicationDetailsSchema = z.object({
  notes: z.string().max(10000).optional(),
  nextAction: z.string().trim().max(500).nullable().optional(),
  nextActionDate: z.string().date().nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "At least one field must be supplied");

export const changeApplicationStatusSchema = z.object({
  status: z.enum([
    "Draft", "Submitted", "Under review", "Interview",
    "Offer", "Accepted", "Rejected", "Withdrawn",
  ]),
  correctionReason: z.string().trim().min(1).max(1000).optional(),
}).strict().superRefine((value, context) => {
  if (value.correctionReason !== undefined && !value.correctionReason.trim()) {
    context.addIssue({ code: "custom", path: ["correctionReason"], message: "A correction reason is required." });
  }
});
