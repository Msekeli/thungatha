import { connection } from "next/server";
import { getAuthenticatedIdentity, hasClerkConfiguration } from "@/thungatha-features/authentication/server/identity";
import { apiError } from "@/lib/http/api-response";

export async function resolveOptionalJobIdentity() {
  await connection();
  let identity: Awaited<ReturnType<typeof getAuthenticatedIdentity>> = null;
  if (hasClerkConfiguration()) {
    try {
      identity = await getAuthenticatedIdentity();
    } catch {
      return {
        identity: null,
        response: apiError("Authentication could not be verified", 503),
      };
    }
  }
  return { identity, response: null };
}
