import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/jobs/route";
import {
  getAuthenticatedIdentity,
  hasClerkConfiguration,
} from "@/thungatha-features/authentication/server/identity";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server";
import {
  createQueryMock,
  scoutVacancyRecord,
} from "@/tests/test-support/job-discovery-api-mocks";

vi.mock("@/thungatha-features/authentication/server/identity", () => ({
  getAuthenticatedIdentity: vi.fn(),
  hasClerkConfiguration: vi.fn(),
}));
vi.mock(
  "@/thungatha-features/job-discovery/server/candidate-fact-reader",
  () => ({
    readCandidateFacts: vi.fn().mockResolvedValue(null),
  }),
);
vi.mock("@/lib/supabase/server", () => ({
  createAuthenticatedSupabaseClient: vi.fn(),
  createPublicSupabaseClient: vi.fn(),
  SupabaseConfigurationError: class SupabaseConfigurationError extends Error {},
}));
vi.mock("@/thungatha-features/job-discovery/server/job-ai-queue", () => ({
  enqueueVisibleJobAssessments: vi.fn().mockResolvedValue(0),
}));
vi.mock("@/thungatha-features/job-discovery/server/job-ai-worker", () => ({
  processJobAiQueue: vi.fn(),
}));

const identity = vi.mocked(getAuthenticatedIdentity);
const configured = vi.mocked(hasClerkConfiguration);
const client = vi.mocked(createAuthenticatedSupabaseClient);

describe("GET /api/jobs user state feed", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    configured.mockReturnValue(true);
    identity.mockResolvedValue({ userId: "alice", getToken: vi.fn() });
  });

  it("requires identity for user-state cache requests", async () => {
      identity.mockResolvedValue(null);
      const response = await GET(
        new Request("http://localhost/api/jobs?statesOnly=1"),
      );
      expect(response.status).toBe(401);
    });
});
