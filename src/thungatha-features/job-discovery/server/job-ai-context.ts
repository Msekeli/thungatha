import "server-only";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { buildJobEvidence } from "./job-ai-evidence";

export const JOB_AI_UNDERSTANDING_VERSION = "m3-understanding-v6";
export const JOB_AI_ASSESSMENT_VERSION = "m3-ai-v8";

export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server-side secret configuration is missing.");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

export type JobMatchingContext = {
  title: string;
  employerName: string | null;
  locationText: string | null;
  description: string;
};

export function createJobMatchingContext(input: {
  title?: string | null;
  employer_name?: string | null;
  location_text?: string | null;
  description?: string | null;
}): JobMatchingContext {
  return {
    title: input.title?.trim() ?? "",
    employerName: input.employer_name?.trim() || null,
    locationText: input.location_text?.trim() || null,
    description: input.description ?? "",
  };
}

export function hashJobContext(context: JobMatchingContext) {
  return createHash("sha256")
    .update(JSON.stringify({
      title: context.title,
      employerName: context.employerName,
      locationText: context.locationText,
      description: context.description,
    }))
    .digest("hex");
}

export function hashDescription(description: string) {
  return createHash("sha256").update(description).digest("hex");
}

export function isUsableJobDescription(description: string | null | undefined): boolean {
  if (!description || typeof description !== "string") return false;
  return buildJobEvidence(description.trim()).length > 0;
}
