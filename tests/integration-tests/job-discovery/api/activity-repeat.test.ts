import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/jobs/[id]/activity/route";
import { resolveJobDiscoveryUser } from "@/thungatha-features/job-discovery/server/job-discovery-identity";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase/server";
import { scoutVacancyRecord } from "@/tests/test-support/job-discovery-api-mocks";
import {
  createRepeatConfirmationQueries,
} from "@/tests/test-support/job-activity-repeat-fixtures";

vi.mock(
  "@/thungatha-features/job-discovery/server/job-discovery-identity",
  () => ({
    resolveJobDiscoveryUser: vi.fn(),
  }),
);
vi.mock("@/lib/supabase/server", () => ({
  createAuthenticatedSupabaseClient: vi.fn(),
  SupabaseConfigurationError: class SupabaseConfigurationError extends Error {},
}));

const identity = vi.mocked(resolveJobDiscoveryUser);
const client = vi.mocked(createAuthenticatedSupabaseClient);
const context = { params: Promise.resolve({ id: scoutVacancyRecord.id }) };

describe("POST /api/jobs/[id]/activity", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    identity.mockResolvedValue({
      user: { userId: "alice", getToken: vi.fn() },
      response: null,
    });
  });

  it("preserves an existing applied timestamp on repeat confirmation", async () => {
    const appliedAt = "2026-11-06T08:30:00Z";
    const { from, write } = createRepeatConfirmationQueries(appliedAt);
    client.mockResolvedValue({ from } as never);

    const response = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ action: "confirm_applied" }),
      }),
      context,
    );

    expect(response.status).toBe(200);
    expect(write.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ applied_at: appliedAt }),
      { onConflict: "user_id,job_id" },
    );
  });
});
