import { timingSafeEqual } from "node:crypto";

export function isAuthorised(request: Request) {
  const expectedSecret = process.env.AI_WORKER_SECRET;
  if (!expectedSecret) return false;
  const authorization = request.headers.get("authorization") ?? "";
  const suppliedSecret = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  const expected = Buffer.from(expectedSecret);
  const supplied = Buffer.from(suppliedSecret);
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

export function parseJobIds(rawBody: string): { jobIds?: string[]; error?: string } {
  if (!rawBody.trim()) return {};
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return { error: "Request body must be valid JSON." };
  }
  if (
    !body ||
    typeof body !== "object" ||
    !("jobIds" in body) ||
    !Array.isArray((body as { jobIds: unknown }).jobIds) ||
    (body as { jobIds: unknown[] }).jobIds.length === 0 ||
    !(body as { jobIds: unknown[] }).jobIds.every(
      (id) =>
        typeof id === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id),
    )
  ) {
    return { error: "Provide a non-empty jobIds array containing valid UUIDs." };
  }
  return { jobIds: [...new Set((body as { jobIds: string[] }).jobIds)] };
}
