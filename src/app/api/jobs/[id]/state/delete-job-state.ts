import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, apiFailure } from "@/lib/http/api-response";
import {
  createAuthenticatedSupabaseClient,
  SupabaseConfigurationError,
} from "@/lib/supabase/server";
import { resolveJobDiscoveryUser } from "@/thungatha-features/job-discovery/server/job-discovery-identity";

const idSchema = z.string().uuid();

export async function handleDeleteJobState(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return apiError("Invalid job ID", 400);
  const { user, response } = await resolveJobDiscoveryUser();
  if (response) return response;

  try {
    const db = await createAuthenticatedSupabaseClient(user!.getToken);
    const { data: job, error: jobError } = await db
      .from("jobs")
      .select("employer_key")
      .eq("id", id)
      .maybeSingle();
    if (jobError) throw jobError;

    const { error } = await db
      .from("user_job_states")
      .delete()
      .eq("user_id", user!.userId)
      .eq("job_id", id);
    if (error) throw error;

    if (job?.employer_key) {
      const { error: employerError } = await db
        .from("user_employer_dismissals")
        .delete()
        .eq("user_id", user!.userId)
        .eq("employer_key", job.employer_key);
      if (employerError) throw employerError;
    }
    return NextResponse.json({ state: null });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return apiError("Job storage is not configured", 503);
    }
    return apiFailure(error);
  }
}
