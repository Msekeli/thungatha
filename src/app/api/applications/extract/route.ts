import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/http/api-response";
import { resolveProfileIdentity } from "@/thungatha-features/user-profile/server/profile-route-auth";
import { extractJobPage } from "@/thungatha-features/job-tracking/server/extract-job-page";
import { fetchJobPage } from "@/thungatha-features/job-tracking/server/fetch-job-page";

export const maxDuration = 30;

const requestSchema = z.object({ url: z.string().url().max(2000) }).strict();

export async function POST(request: Request) {
  const { identity, response } = await resolveProfileIdentity();
  if (response) return response;
  if (!identity) return apiError("Authentication required", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Invalid JSON body", 400);
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return apiError("Enter a valid job advert URL.", 400);

  try {
    const page = await fetchJobPage(parsed.data.url);
    return NextResponse.json(extractJobPage(page.html, page.url));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not extract this job advert.";
    return apiError(message, 422);
  }
}
