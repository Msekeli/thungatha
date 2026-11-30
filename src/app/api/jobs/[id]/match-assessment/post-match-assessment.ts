import { NextResponse } from "next/server";
import { apiError, apiFailure } from "@/lib/http/api-response";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server";
import {
  isUsableJobDescription,
  JOB_AI_ASSESSMENT_VERSION,
} from "@/thungatha-features/job-discovery/server/job-ai-queue";
import {
  createJobMatchingContext,
  hashJobContext,
} from "@/thungatha-features/job-discovery/server/job-ai-queue-eligibility";
import type { AuthIdentity } from "./auth-helper";
import { queueMatchAssessment } from "./queue-match-assessment";

export async function postMatchAssessment(id: string, identity: AuthIdentity) {
  try {
    const db = await createAuthenticatedSupabaseClient(identity.getToken);
    const [profileResult, jobResult] = await Promise.all([
      db
        .from("profiles")
        .select("profile_version,confirmed_at")
        .eq("user_id", identity.userId)
        .maybeSingle(),
      db
        .from("jobs")
        .select("title,employer_name,location_text,description")
        .eq("id", id)
        .maybeSingle(),
    ]);
    if (profileResult.error) throw profileResult.error;
    if (jobResult.error) throw jobResult.error;
    if (!jobResult.data) return apiError("Job not found", 404);
    if (!profileResult.data?.confirmed_at) {
      return NextResponse.json(
        { status: "profile_unconfirmed" },
        { status: 409 },
      );
    }

    const context = createJobMatchingContext(jobResult.data);
    if (!isUsableJobDescription(context.description)) {
      return NextResponse.json(
        { status: "unusable_description" },
        { status: 422 },
      );
    }
    const profileVersion = profileResult.data.profile_version ?? 1;
    const contextHash = hashJobContext(context);
    const assessmentQuery = await db
      .from("job_match_assessments")
      .select("classification,created_at")
      .eq("user_id", identity.userId)
      .eq("job_id", id)
      .eq("profile_version", profileVersion)
      .eq("job_context_hash", contextHash)
      .eq("assessment_version", JOB_AI_ASSESSMENT_VERSION)
      .maybeSingle();
    if (assessmentQuery.error) throw assessmentQuery.error;
    if (assessmentQuery.data) {
      return NextResponse.json({
        status: "ready",
        assessment: assessmentQuery.data,
      });
    }

    return queueMatchAssessment({
      userId: identity.userId,
      jobId: id,
      profileVersion,
      contextHash,
    });
  } catch (error) {
    return apiFailure(error);
  }
}
