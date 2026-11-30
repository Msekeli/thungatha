import type { ApplicationRecord } from "../types/application";
import type { ApplicationFormValues } from "./record-application-form";

export async function submitRecordedApplication(
  values: ApplicationFormValues,
  onCreate: (application: Omit<ApplicationRecord, "id">) => Promise<void>,
) {
  await onCreate({
    ...values,
    company: values.company.trim(),
    jobTitle: values.jobTitle.trim(),
    url: values.url.trim(),
    notes: values.notes.trim(),
    statusHistory: [
      {
        id: crypto.randomUUID(),
        fromStatus: null,
        toStatus: values.status,
        changedAt: new Date().toISOString(),
        actor: "user",
      },
    ],
  });
}
