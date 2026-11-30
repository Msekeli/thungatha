"use client";

import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { ApplicationRecord } from "../types/application";
import type { ApplicationFormValues, UpdateApplicationField } from "./record-application-form";

type Props = { values: ApplicationFormValues; update: UpdateApplicationField };

export function RecordApplicationCoreFields({ values, update }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="space-y-1.5 text-sm font-medium">
        Company / employer <span className="text-destructive">*</span>
        <Input required autoFocus value={values.company}
          onChange={(event) => update("company", event.target.value)}
          placeholder="e.g. Acme Technologies" />
      </label>
      <label className="space-y-1.5 text-sm font-medium">
        Job title <span className="text-destructive">*</span>
        <Input required value={values.jobTitle}
          onChange={(event) => update("jobTitle", event.target.value)}
          placeholder="e.g. Frontend Developer" />
      </label>
      <label className="space-y-1.5 text-sm font-medium">
        Application date
        <Input required type="date" value={values.applicationDate}
          onChange={(event) => update("applicationDate", event.target.value)} />
      </label>
      <label className="space-y-1.5 text-sm font-medium">
        Where did you apply?
        <NativeSelect value={values.source}
          onChange={(event) => update("source", event.target.value)}>
          <option value="">Select a source</option>
          <option value="Company website">Company website</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="Indeed">Indeed</option>
          <option value="PNet">PNet</option>
          <option value="Recruitment agency">Recruitment agency</option>
          <option value="Thungatha">Thungatha</option>
          <option value="Other">Other</option>
        </NativeSelect>
      </label>
      <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
        Current status
        <NativeSelect value={values.status}
          onChange={(event) => update("status", event.target.value as ApplicationRecord["status"])}>
          {(["Draft", "Submitted"] as const).map((status) => <option key={status} value={status}>{status}</option>)}
        </NativeSelect>
        <span className="block text-xs font-normal text-muted-foreground">
          Choose Submitted only if you have actually sent the application.
        </span>
      </label>
    </div>
  );
}
