import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, apiFailure } from "@/lib/http/api-response";
import {
  createAuthenticatedSupabaseClient,
  SupabaseConfigurationError,
} from "@/lib/supabase/server";
import { resolveJobDiscoveryUser } from "@/thungatha-features/job-discovery/server/job-discovery-identity";
import {
  readUserJobActivity,
  recordUserJobActivity,
} from "@/thungatha-features/job-discovery/server/job-activity-repository";
import { createApplication } from "@/thungatha-features/job-tracking/server/application-repository";
import { jobDescriptionToText } from "@/lib/text/job-description";

const idSchema = z.string().uuid();
const bodySchema = z
  .object({ action: z.enum(["opened_application", "confirm_applied"]) })
  .strict();

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { user, response } = await resolveJobDiscoveryUser();
  if (response) return response;
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return apiError("Invalid job ID", 400);

  try {
    const db = await createAuthenticatedSupabaseClient(user!.getToken);
    const activity = await readUserJobActivity(db, user!.userId, id);
    return NextResponse.json({ activity });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return apiError("Job storage is not configured", 503);
    }
    return apiFailure(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { user, response } = await resolveJobDiscoveryUser();
  if (response) return response;
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return apiError("Invalid job ID", 400);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid JSON body", 400);
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return apiError("Unsupported activity action", 400);

  try {
    const db = await createAuthenticatedSupabaseClient(user!.getToken);

    let applicationId: string | null = null;
    if (parsed.data.action === "confirm_applied") {
      // Read the canonical catalogue record on the server. Never trust a
      // browser-supplied title, employer or description for an application.
      const { data: job, error: jobError } = await db
        .from("jobs")
        .select("id,title,employer_name,description,application_url")
        .eq("id", id)
        .not("scout_vacancy_id", "is", null)
        .maybeSingle();
      if (jobError) throw jobError;
      if (!job) return apiError("Job not found", 404);

      // A retry must not create a second application for the same user/job.
      const { data: existingApplication, error: existingError } = await db
        .from("job_applications")
        .select("id")
        .eq("user_id", user!.userId)
        .eq("discovery_job_id", id)
        .limit(1)
        .maybeSingle();
      if (existingError) throw existingError;

      if (existingApplication) {
        applicationId = existingApplication.id;
      } else {
        const today = new Date().toISOString().slice(0, 10);
        applicationId = await createApplication(db, {
          company: job.employer_name,
          jobTitle: job.title,
          applicationDate: today,
          sourceKind: "discovery",
          sourceLabel: "Thungatha Job Discovery",
          sourceUrl: job.application_url,
          discoveryJobId: job.id,
          status: "Submitted",
          notes: "",
          // Keep an immutable copy so Job Tracking remains useful if the
          // shared listing later expires or is removed.
          jobDescriptionSnapshot: jobDescriptionToText(job.description ?? ""),
        });
      }
    }

    const result = await recordUserJobActivity(
      db,
      user!.userId,
      id,
      parsed.data.action,
    );
    if (result.status === "not-found") return apiError("Job not found", 404);
    if (result.status === "application-url-missing") {
      return apiError("No application destination is available", 409);
    }
    return NextResponse.json({
      activity: result.activity,
      ...(applicationId ? { applicationId } : {}),
    });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return apiError("Job storage is not configured", 503);
    }
    return apiFailure(error);
  }
}
