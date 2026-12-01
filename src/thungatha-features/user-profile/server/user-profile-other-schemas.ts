import { z } from "zod";

export const projectItemSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    name: z.string().trim().min(1).max(150),
    description: z.string().trim().max(5000).nullable().optional(),
    role: z.string().trim().max(150).nullable().optional(),
    url: z.string().trim().max(255).nullable().optional(),
  })
  .strict();

export const languageItemSchema = z.string().trim().min(1).max(100);

export const personalAttributeItemSchema = z.string().trim().min(1).max(150);

export const masterCvMetadataSchema = z
  .object({
    filename: z.string().trim().min(1).max(255),
    fileSize: z.number().int().nonnegative(),
    uploadedAt: z.string().trim().min(1).max(100),
    storagePath: z.string().trim().max(500).nullable().optional(),
  })
  .strict();
