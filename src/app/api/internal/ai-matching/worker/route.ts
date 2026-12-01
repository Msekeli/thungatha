import "server-only";

import { NextResponse } from "next/server";
import { processJobAiQueue } from "@/thungatha-features/job-discovery/server/job-ai-worker";
import { isAuthorised, parseJobIds } from "./worker-request";

export const maxDuration = 300;



export async function POST(request: Request) {
  if (!isAuthorised(request)) {
    return NextResponse.json(
      { error: "A valid AI worker secret is required." },
      { status: 401 },
    );
  }
  try {
    const parsed = parseJobIds(await request.text());
    if (parsed.error) return NextResponse.json({ error: parsed.error }, { status: 400 });
    const { jobIds } = parsed;
    const result = await processJobAiQueue({ jobIds });
    const success = result.failed === 0;
    return NextResponse.json(
      { success, ...result },
      { status: success ? 200 : 503 },
    );
  } catch (error) {
    const errorRecord =
      error && typeof error === "object"
        ? (error as {
            message?: unknown;
            code?: unknown;
            details?: unknown;
            hint?: unknown;
          })
        : null;
    console.error("[AI job matching] Worker invocation failed:", {
      errorName: error instanceof Error ? error.name : "unknown",
      message:
        error instanceof Error
          ? error.message
          : typeof errorRecord?.message === "string"
            ? [
                errorRecord.message,
                errorRecord.code,
                errorRecord.details,
                errorRecord.hint,
              ]
                .filter(
                  (value): value is string =>
                    typeof value === "string" && value.length > 0,
                )
                .join(" | ")
            : "Unknown error",
    });
    return NextResponse.json(
      { error: "AI worker execution failed." },
      { status: 500 },
    );
  }
}

/**
 * Vercel Cron entry point. Configure CRON_SECRET in the deployment environment.
 * The worker remains safe for overlapping invocations because the database
 * claim function owns task locking.
 */
import { handleCronWorker } from "./worker-cron";

export async function GET(request: Request) {
  return handleCronWorker(request);
}
