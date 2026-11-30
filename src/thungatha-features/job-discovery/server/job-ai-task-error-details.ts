import type { TaskError, TaskRetryDetails } from "./job-ai-task-error-types";

function readTaskError(error: unknown): TaskError | null {
  return error && typeof error === "object" ? (error as TaskError) : null;
}

function describeTaskError(error: unknown, record: TaskError | null) {
  if (error instanceof Error) return error.message;
  if (typeof record?.message !== "string") return "AI task processing failed";
  return [record.message, record.code, record.details, record.hint]
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .join(" | ");
}

export function getTaskRetryDetails(error: unknown): TaskRetryDetails {
  const record = readTaskError(error);
  const message = describeTaskError(error, record)
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "[REDACTED]")
    .slice(0, 500);
  const retryAfterMs =
    typeof record?.retryAfterMs === "number" && Number.isFinite(record.retryAfterMs)
      ? Math.max(0, record.retryAfterMs)
      : 0;
  return { record, message, terminal: record?.retryable === false, retryAfterMs };
}
