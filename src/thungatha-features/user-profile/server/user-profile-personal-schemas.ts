import { z } from "zod";

export const personalDetailsSchema = z
  .object({
    fullName: z.string().trim().min(1).max(150).nullable().optional(),
    email: z.string().trim().email().max(255).nullable().optional(),
    phone: z.string().trim().max(50).nullable().optional(),
    location: z.string().trim().max(150).nullable().optional(),
    country: z.string().trim().max(100).nullable().optional(),
    residentialSuburb: z.string().trim().max(150).nullable().optional(),
    residentialCity: z.string().trim().max(150).nullable().optional(),
    residentialProvince: z.string().trim().max(150).nullable().optional(),
    residentialPostalCode: z.string().trim().max(20).nullable().optional(),
    linkedinUrl: z.string().trim().max(255).nullable().optional(),
    portfolioUrl: z.string().trim().max(255).nullable().optional(),
  })
  .strict();

export const workExperienceItemSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    jobTitle: z.string().trim().min(1).max(150),
    employer: z.string().trim().min(1).max(150),
    location: z.string().trim().max(150).nullable().optional(),
    startDate: z.string().trim().min(1).max(50),
    endDate: z.string().trim().max(50).nullable().optional(),
    isCurrent: z.boolean().default(false),
    description: z.string().trim().max(5000).nullable().optional(),
    achievements: z
      .array(z.string().trim().min(1).max(1000))
      .max(50)
      .optional(),
  })
  .strict()
  .superRefine((item, context) => {
    if (!item.isCurrent && item.endDate && item.endDate < item.startDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date cannot be before start date.",
      });
    }
  });

export const educationItemSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    educationLevel: z.string().trim().min(1).max(100).nullable().optional(),
    qualification: z.string().trim().min(1).max(150),
    institution: z.string().trim().min(1).max(150),
    fieldOfStudy: z.string().trim().max(150).nullable().optional(),
    startDate: z.string().trim().max(50).nullable().optional(),
    endDate: z.string().trim().max(50).nullable().optional(),
    isCurrent: z.boolean().optional().default(false),
  })
  .strict()
  .superRefine((item, context) => {
    if (item.startDate && item.endDate && item.endDate < item.startDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Completion date cannot be before start date.",
      });
    }
  });
