"use client";

import { useState, type FormEvent } from "react";
import { ClipboardPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ApplicationRecord } from "../types/application";
import { RecordApplicationCoreFields } from "./record-application-core-fields";
import { RecordApplicationExtraFields } from "./record-application-extra-fields";
import { initialApplicationValues, type ApplicationFormValues } from "./record-application-form";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (application: Omit<ApplicationRecord, "id">) => Promise<void>;
};

export function RecordApplicationDialog({ open, onClose, onCreate }: Props) {
  const [values, setValues] = useState<ApplicationFormValues>(initialApplicationValues);
  const [error, setError] = useState("");
  if (!open) return null;

  function update<K extends keyof ApplicationFormValues>(
    key: K, value: ApplicationFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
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
      statusHistory: [{
        id: crypto.randomUUID(),
        fromStatus: null,
        toStatus: values.status,
        changedAt: new Date().toISOString(),
        actor: "user",
      }],
    });
      setValues(initialApplicationValues);
      onClose();
    } catch {
      setError("The application could not be saved. Check the required fields and try again.");
    }
  }

  return (
    <Modal title="Record an application"
      description="Capture the role and where you are in the application process."
      onClose={onClose}>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <RecordApplicationCoreFields values={values} update={update} />
        <RecordApplicationExtraFields values={values} update={update} />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-col-reverse justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            Preview only. Records reset when this page session ends.
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="min-h-11" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="min-h-11"><ClipboardPlus data-icon="inline-start" />Save application</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
