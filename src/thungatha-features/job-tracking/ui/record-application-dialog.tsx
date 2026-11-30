"use client";

import { ClipboardPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ApplicationRecord } from "../types/application";
import { RecordApplicationCoreFields } from "./record-application-core-fields";
import { RecordApplicationExtraFields } from "./record-application-extra-fields";
import { RecordApplicationUrlField } from "./record-application-url-field";
import { useRecordApplicationForm } from "./use-record-application-form";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (application: Omit<ApplicationRecord, "id">) => Promise<void>;
};

export function RecordApplicationDialog({ open, onClose, onCreate }: Props) {
  const form = useRecordApplicationForm(onCreate, onClose);
  if (!open) return null;

  return (
    <Modal
      title="Record an application"
      description="Paste a job link and let Thungatha fill in the details."
      variant="detail"
      onClose={onClose}
    >
      <form className="space-y-4" onSubmit={form.handleSubmit}>
        <RecordApplicationUrlField
          onExtracted={form.applyExtraction}
          onManual={form.enterManually}
        />
        {form.showFields && (
          <>
            <div className="rounded-lg border border-border p-3">
              <p className="mb-3 text-xs text-muted-foreground">
                Review the extracted information. You can correct anything before saving.
              </p>
              <RecordApplicationCoreFields values={form.values} update={form.update} />
            </div>
            <RecordApplicationExtraFields values={form.values} update={form.update} />
            {form.error && (
              <p role="alert" className="text-sm text-destructive">
                {form.error}
              </p>
            )}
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
