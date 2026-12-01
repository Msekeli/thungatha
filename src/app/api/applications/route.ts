import { NextResponse } from "next/server";
import { apiError, apiFailure } from "@/lib/http/api-response";
import { createAuthenticatedSupabaseClient, SupabaseConfigurationError } from "@/lib/supabase/server";
import { resolveProfileIdentity } from "@/thungatha-features/user-profile/server/profile-route-auth";
import { createApplicationSchema } from "@/thungatha-features/job-tracking/server/application-request-schema";
import { createApplication, listApplicationHistory, listApplications } from "@/thungatha-features/job-tracking/server/application-repository";

export async function GET() {
  const { identity, response } = await resolveProfileIdentity();
  if (response || !identity) return response;
  try {
    const db = await createAuthenticatedSupabaseClient(identity.getToken);
    const applications = await listApplications(db, identity.userId);
    const history = await listApplicationHistory(db, identity.userId, applications.map((item) => item.id));
    return NextResponse.json({ applications, history });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) return apiError("Application storage is not configured", 503);
    return apiFailure(error);
  }
}

export async function POST(request: Request) {
  const { identity, response } = await resolveProfileIdentity();
  if (response || !identity) return response;
  let body: unknown;
  try { body = await request.json(); } catch { return apiError("Invalid JSON body", 400); }
  const parsed = createApplicationSchema.safeParse(body);
  if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Invalid application record", 400);
  try {
    const db = await createAuthenticatedSupabaseClient(identity.getToken);
    const id = await createApplication(db, parsed.data);
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) return apiError("Application storage is not configured", 503);
    return apiFailure(error);
  }
}
