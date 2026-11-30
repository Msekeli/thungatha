import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MonthYearPicker } from "@/components/ui/month-year-picker";
import type { ExperienceDraft } from "./profile-experience-form";

const Required = () => (
  <span className="font-normal text-destructive">(Required)</span>
);

export function ProfileExperienceFields({
  value,
  set,
}: {
  value: ExperienceDraft;
  set: (key: keyof ExperienceDraft, next: string | boolean) => void;
}) {
  return (
<div className="grid gap-4 sm:grid-cols-2">
  <label className="space-y-2 text-sm font-medium">
    Job title <Required />
    <Input
      required
      value={value.title}
      onChange={(e) => set("title", e.target.value)}
      placeholder="e.g. Software Engineer"
    />
  </label>
  <label className="space-y-2 text-sm font-medium">
    Employer <Required />
    <Input
      required
      value={value.employer}
      onChange={(e) => set("employer", e.target.value)}
      placeholder="Company or organisation"
    />
  </label>
  <label className="space-y-2 text-sm font-medium">
    Start date <Required />
    <MonthYearPicker
      label="Start month and year"
      value={value.startDate}
      onChange={(date) => set("startDate", date)}
      max={!value.current ? value.endDate || undefined : undefined}
    />
  </label>
  <label className="space-y-2 text-sm font-medium">
    End date{" "}
    {value.current ? (
      <span className="font-normal text-muted-foreground">
        (not needed for current role)
      </span>
    ) : (
      <Required />
    )}
    <MonthYearPicker
      label="End month and year"
      value={value.endDate}
      min={value.startDate || undefined}
      disabled={value.current}
      onChange={(date) => set("endDate", date)}
    />
  </label>
  <label className="space-y-2 text-sm font-medium sm:col-span-2">
    Location{" "}
    <span className="font-normal text-muted-foreground">(optional)</span>
    <Input
      value={value.location}
      onChange={(e) => set("location", e.target.value)}
      placeholder="City, region or remote"
    />
  </label>
</div>
<label className="flex items-center gap-2 text-sm">
  <input
    type="checkbox"
    checked={value.current}
    onChange={(e) => set("current", e.target.checked)}
    className="size-4 rounded border-input accent-primary"
  />
  I currently work here
</label>
<label className="block space-y-2 text-sm font-medium">
  Responsibilities and achievements{" "}
  <span className="font-normal text-muted-foreground">(optional)</span>
  <Textarea
    rows={3}
    maxLength={5000}
    value={value.description}
    onChange={(e) => set("description", e.target.value)}
    placeholder="Describe your impact and responsibilities…"
  />
</label>
  );
}
