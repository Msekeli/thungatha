import "server-only";

import { apiError } from "@/lib/http/api-response";
import {
  getAuthenticatedIdentity,
  hasClerkConfiguration,
} from "@/thungatha-features/authentication/server/identity";

function getSafeErrorDetails(error: unknown) {
  if (!(error instanceof Error)) {
    return { errorName: "unknown", errorMessage: "Non-Error value thrown" };
  }

  // Keep enough detail to diagnose Clerk configuration/middleware failures,
  // while avoiding accidental disclosure of credentials or bearer tokens.
  const errorMessage = error.message
    .replace(/\b(?:sk|pk)_[A-Za-z0-9_-]+\b/g, "[REDACTED_KEY]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [REDACTED]")
    .replace(/\b(?:secret|publishable|authorization|token)\s*[:=]\s*\S+/gi, "$1=[REDACTED]")
    .slice(0, 300);

  return {
    errorName: error.name,
    errorMessage,
  };
}

export async function resolveProfileIdentity() {
  if (!hasClerkConfiguration()) {
    return {
      identity: null,
      response: apiError("Authentication is not configured", 503),
    };
  }

  try {
    const identity = await getAuthenticatedIdentity();
    if (!identity) {
      return {
        identity: null,
        response: apiError("Authentication required", 401),
      };
    }
    return { identity, response: null };
  } catch (error) {
    console.error(
      "Authentication identity resolution failed:",
      getSafeErrorDetails(error),
    );
    return {
      identity: null,
      response: apiError("Authentication could not be verified", 503),
    };
  }
}
