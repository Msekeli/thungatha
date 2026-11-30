import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, apiFailure } from "@/lib/http/api-response";
import { createAuthenticatedSupabaseClient, SupabaseConfigurationError } from "@/lib/supabase/server";
import { resolveProfileIdentity } from "@/thungatha-features/user-profile/server/profile-route-auth";
import { updateApplicationDetailsSchema } from "@/thungatha-features/job-tracking/server/application-request-schema";
import { updateApplicationDetails } from "@/thungatha-features/job-tracking/server/application-repository";

const idSchema = z.string().uuid();

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { identity, response } = await resolveProfileIdentity();
  if (response || !identity) return response;
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return apiError("Invalid application ID", 400);
  let body: unknown;
  try { body = await request.json(); } catch { return apiError("Invalid JSON body", 400); }
  const parsed = updateApplicationDetailsSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Invalid application details", 400);
  try {
    const db = await createAuthenticatedSupabaseClient(identity.getToken);
    const application = await updateApplicationDetails(db, id, parsed.data);
    return NextResponse.json({ application });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) return apiError("Application storage is not configured", 503);
    return apiFailure(error);
  }
}
