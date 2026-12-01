import { z } from "zod";

export const certificationItemSchema = z
  .object({
    id: z.string().trim().min(1).max(150),
    type: z
      .enum([
        "professional-certification",
        "occupational-certificate",
        "professional-licence",
        "drivers-licence",
        "other",
      ])
      .optional(),
    name: z.string().trim().min(1).max(150),
    issuer: z.string().trim().max(150).nullable().optional(),
    issueDate: z.string().trim().max(50).nullable().optional(),
    expiryDate: z.string().trim().max(50).nullable().optional(),
    issuingCountry: z.string().trim().max(100).nullable().optional(),
    licenceCategories: z.array(z.string().trim().max(30)).max(20).optional(),
    licenceNumber: z.string().trim().max(100).nullable().optional(),
    endorsements: z.string().trim().max(500).nullable().optional(),
  })
  .strict()
  .superRefine((item, context) => {
    if (item.issueDate && item.expiryDate && item.expiryDate < item.issueDate) {
      context.addIssue({
        code: "custom",
        path: ["expiryDate"],
        message: "Expiry date cannot be before issue date.",
      });
    }
  });
