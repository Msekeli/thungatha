import type { ApplicationRecord } from "../types/application";

export type ApplicationFormValues = Omit<ApplicationRecord, "id">;
export type ExtractedJob = Pick<ApplicationFormValues, "company" | "jobTitle" | "url" | "source" | "jobDescription">;
export type ApplicationFormField = keyof ApplicationFormValues;
export type UpdateApplicationField = <K extends ApplicationFormField>(
  key: K,
  value: ApplicationFormValues[K],
) => void;

export const initialApplicationValues: ApplicationFormValues = {
  company: "",
  jobTitle: "",
  applicationDate: "",
  source: "",
  url: "",
  status: "Draft",
  statusHistory: [],
  notes: "",
  jobDescription: "",
  nextAction: "",
  nextActionDate: "",
};
