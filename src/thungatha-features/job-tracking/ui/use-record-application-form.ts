"use client";

import { useState, type FormEvent } from "react";
import type { ApplicationRecord } from "../types/application";
import {
  applicationDateToday,
  initialApplicationValues,
  type ApplicationFormValues,
  type ExtractedJob,
} from "./record-application-form";
import { submitRecordedApplication } from "./submit-recorded-application";

export function useRecordApplicationForm(
  onCreate: (application: Omit<ApplicationRecord, "id">) => Promise<void>,
  onClose: () => void,
) {
  const [values, setValues] = useState<ApplicationFormValues>(initialApplicationValues);
  const [error, setError] = useState("");
  const [showFields, setShowFields] = useState(false);

  function update<K extends keyof ApplicationFormValues>(
    key: K,
    value: ApplicationFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function applyExtraction(job: ExtractedJob) {
    setValues((current) => ({
      ...current,
      ...job,
      applicationDate: applicationDateToday(),
      status: "Draft",
    }));
    setShowFields(true);
  }

  function enterManually() {
    setValues((current) => ({
      ...current,
      applicationDate: current.applicationDate || applicationDateToday(),
    }));
    setShowFields(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await submitRecordedApplication(values, onCreate);
      setValues(initialApplicationValues);
      setShowFields(false);
      onClose();
    } catch {
      setError("The application could not be saved. Check the required fields and try again.");
    }
  }

  return {
    values,
    error,
    showFields,
    update,
    applyExtraction,
    enterManually,
    handleSubmit,
  };
}
