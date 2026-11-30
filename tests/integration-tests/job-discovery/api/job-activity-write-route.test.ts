import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/jobs/[id]/activity/route";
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
vi.mock("@/lib/supabase/server", () => ({
  createAuthenticatedSupabaseClient: vi.fn(),
  SupabaseConfigurationError: class SupabaseConfigurationError extends Error {},
}));

const identity = vi.mocked(getAuthenticatedIdentity);
const configured = vi.mocked(hasClerkConfiguration);
const client = vi.mocked(createAuthenticatedSupabaseClient);
const context = { params: Promise.resolve({ id: scoutVacancyRecord.id }) };

describe("POST /api/jobs/[id]/activity", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    configured.mockReturnValue(true);
    identity.mockResolvedValue({ userId: "alice", getToken: vi.fn() });
  });

  it("records a visit using the direct application URL on the Scout vacancy", async () => {
      const vacancy = createQueryMock({
        data: {
          id: scoutVacancyRecord.id,
          application_url: scoutVacancyRecord.application_url,
        },
        error: null,
      });
      const existing = createQueryMock({ data: null, error: null });
      const saved = {
        application_link_opened_at: "2026-11-07T10:00:00Z",
        applied_at: null,
      };
      const write = createQueryMock({ data: saved, error: null });
      const from = vi
        .fn()
        .mockReturnValueOnce(vacancy)
        .mockReturnValueOnce(existing)
        .mockReturnValueOnce(write);
      client.mockResolvedValue({ from } as never);
      const response = await POST(
        new Request("http://localhost", {
          method: "POST",
          body: JSON.stringify({ action: "opened_application" }),
        }),
        context,
      );
  
      expect(response.status).toBe(200);
      expect(vacancy.not).toHaveBeenCalledWith("scout_vacancy_id", "is", null);
      expect(write.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: "alice",
          job_id: scoutVacancyRecord.id,
        }),
        { onConflict: "user_id,job_id" },
      );
    });

  it("rejects application visits when no direct URL exists", async () => {
      const vacancy = createQueryMock({
        data: { id: scoutVacancyRecord.id, application_url: null },
        error: null,
      });
      client.mockResolvedValue({
        from: vi.fn().mockReturnValue(vacancy),
      } as never);
      const response = await POST(
        new Request("http://localhost", {
          method: "POST",
          body: JSON.stringify({ action: "opened_application" }),
        }),
        context,
      );
      expect(response.status).toBe(409);
    });

  it("creates a Submitted Job Tracking record with a full description snapshot when applied is confirmed", async () => {
    const job = createQueryMock({ data: scoutVacancyRecord, error: null });
    const noExistingApplication = createQueryMock({ data: null, error: null });
    const activityJob = createQueryMock({
      data: {
        id: scoutVacancyRecord.id,
        application_url: scoutVacancyRecord.application_url,
      },
      error: null,
    });
    const noActivity = createQueryMock({ data: null, error: null });
    const savedActivity = {
      application_link_opened_at: "2026-11-07T10:00:00Z",
      applied_at: "2026-11-07T10:05:00Z",
    };
    const activityWrite = createQueryMock({ data: savedActivity, error: null });
    const from = vi.fn()
      .mockReturnValueOnce(job)
      .mockReturnValueOnce(noExistingApplication)
      .mockReturnValueOnce(activityJob)
      .mockReturnValueOnce(noActivity)
      .mockReturnValueOnce(activityWrite);
    const rpc = vi.fn().mockResolvedValue({
      data: "123e4567-e89b-42d3-a456-426614174099",
      error: null,
    });
    client.mockResolvedValue({ from, rpc } as never);

    const response = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ action: "confirm_applied" }),
      }),
      context,
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(rpc).toHaveBeenCalledWith("create_job_application", expect.objectContaining({
      p_company: scoutVacancyRecord.employer_name,
      p_job_title: scoutVacancyRecord.title,
      p_source_kind: "discovery",
      p_source_label: "Thungatha Job Discovery",
      p_source_url: scoutVacancyRecord.application_url,
      p_discovery_job_id: scoutVacancyRecord.id,
      p_status: "Submitted",
      p_job_description_snapshot: "Role\\nBuild software applications with the team.",
    }));
    expect(payload.applicationId).toBe("123e4567-e89b-42d3-a456-426614174099");
    expect(payload.activity.applied_at).toBe(savedActivity.applied_at);
  });

});
