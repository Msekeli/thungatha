"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  ApplicationFormValues,
  UpdateApplicationField,
} from "./record-application-form";

type Props = { values: ApplicationFormValues; update: UpdateApplicationField };

export function RecordApplicationExtraFields({ values, update }: Props) {
  return (
    <details className="rounded-lg border border-border px-3 py-2">
      <summary className="cursor-pointer text-sm font-medium text-foreground">
        Optional details
      </summary>
      <div className="space-y-4 pt-3">
        <label className="block space-y-1.5 text-sm font-medium">
          Job advert / application link
          <span className="font-normal text-muted-foreground"> (optional)</span>
          <Input
            type="url"
            value={values.url}
            onChange={(event) => update("url", event.target.value)}
            placeholder="https://..."
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Next action <span className="font-normal text-muted-foreground">(optional)</span>
          <Input
            value={values.nextAction}
            onChange={(event) => update("nextAction", event.target.value)}
            placeholder="e.g. Follow up with recruiter"
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Next action date <span className="font-normal text-muted-foreground">(optional)</span>
          <Input
            type="date"
            value={values.nextActionDate}
            onChange={(event) => update("nextActionDate", event.target.value)}
          />
          <span className="block text-xs font-normal text-muted-foreground">
            This records your intended next step. It does not send a reminder.
          </span>
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Notes <span className="font-normal text-muted-foreground">(optional)</span>
          <Textarea
            rows={3}
            value={values.notes}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Add context, contact details or a reminder..."
          />
        </label>
        <details className="rounded-lg border border-border px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium text-foreground">
            Add job description (optional)
          </summary>
          <div className="pt-3">
            <Textarea
              rows={5}
              value={values.jobDescription}
              onChange={(event) => update("jobDescription", event.target.value)}
              placeholder="Paste the job advert if you need it alongside this application."
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Full job descriptions are subject to the product retention rules.
            </p>
          </div>
        </details>
      </div>
    </details>
  );
}
