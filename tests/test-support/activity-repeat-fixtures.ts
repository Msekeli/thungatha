import { vi } from "vitest";
import {
  createQueryMock,
  scoutVacancyRecord,
} from "@/tests/test-support/job-discovery-api-mocks";

export function createRepeatConfirmationQueries(appliedAt: string) {
  const job = createQueryMock({
    data: {
      id: scoutVacancyRecord.id,
      title: scoutVacancyRecord.title,
      employer_name: scoutVacancyRecord.employer_name,
      description: scoutVacancyRecord.description,
      application_url: scoutVacancyRecord.application_url,
    },
    error: null,
  });
  const existingApplication = createQueryMock({
    data: { id: "existing-application" },
    error: null,
  });
  const activityJob = createQueryMock({
    data: { id: scoutVacancyRecord.id, application_url: null },
    error: null,
  });
  const existingActivity = createQueryMock({
    data: { application_link_opened_at: null, applied_at: appliedAt },
    error: null,
  });
  const write = createQueryMock({
    data: { application_link_opened_at: null, applied_at: appliedAt },
    error: null,
  });
  const from = vi.fn()
    .mockReturnValueOnce(job)
    .mockReturnValueOnce(existingApplication)
    .mockReturnValueOnce(activityJob)
    .mockReturnValueOnce(existingActivity)
    .mockReturnValueOnce(write);
  return { from, write };
}
