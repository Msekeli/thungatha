"use client";

import { useState, type FormEvent } from "react";
import { ClipboardPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ApplicationRecord } from "../types/application";
import { RecordApplicationCoreFields } from "./record-application-core-fields";
import { RecordApplicationExtraFields } from "./record-application-extra-fields";
import { RecordApplicationUrlField } from "./record-application-url-field";
import {
  initialApplicationValues,
  type ApplicationFormValues,
  type ExtractedJob,
} from "./record-application-form";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (application: Omit<ApplicationRecord, "id">) => Promise<void>;
};

const today = () => {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export function RecordApplicationDialog({ open, onClose, onCreate }: Props) {
  const [values, setValues] = useState<ApplicationFormValues>(initialApplicationValues);
  const [error, setError] = useState("");
  const [showFields, setShowFields] = useState(false);
  if (!open) return null;

  function update<K extends keyof ApplicationFormValues>(
    key: K,
    value: ApplicationFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function applyExtraction(job: ExtractedJob) {
    setValues((current) => ({ ...current, ...job, applicationDate: today(), status: "Draft" }));
    setShowFields(true);
  }

  function enterManually() {
    setValues((current) => ({
      ...current,
      applicationDate: current.applicationDate || today(),
    }));
    setShowFields(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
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
      setValues(initialApplicationValues);
      setShowFields(false);
      onClose();
    } catch {
      setError("The application could not be saved. Check the required fields and try again.");
    }
  }

  return (
    <Modal
      title="Record an application"
      description="Paste a job link and let Thungatha fill in the details."
      variant="detail"
      onClose={onClose}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <RecordApplicationUrlField onExtracted={applyExtraction} onManual={enterManually} />
        {showFields && (
          <>
            <div className="rounded-lg border border-border p-3">
              <p className="mb-3 text-xs text-muted-foreground">
                Review the extracted information. You can correct anything before saving.
              </p>
              <RecordApplicationCoreFields values={values} update={update} />
            </div>
            <RecordApplicationExtraFields values={values} update={update} />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                <ClipboardPlus data-icon="inline-start" />
                Save application
              </Button>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
