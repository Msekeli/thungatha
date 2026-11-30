"use client";
import { Button } from "@/components/ui/button";
import { ProfileExperienceFields } from "./profile-experience-fields";

export type ExperienceDraft = {
  title: string;
  employer: string;
  startDate: string;
  endDate: string;
  location: string;
  current: boolean;
  description: string;
};
export function ProfileExperienceForm({
  value,
  onChange,
  onSave,
  onCancel,
  editing,
}: {
  value: ExperienceDraft;
  onChange: (value: ExperienceDraft) => void;
  onSave: () => void;
  onCancel: () => void;
  editing: boolean;
}) {
  const set = (key: keyof ExperienceDraft, next: string | boolean) =>
    onChange({
      ...value,
      [key]: next,
      ...(key === "current" && next ? { endDate: "" } : {}),
    } as ExperienceDraft);
  return (
    <form
      className="mt-4 space-y-4 rounded-lg border border-border bg-muted/40 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <ProfileExperienceFields value={value} set={set} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="submit"
          disabled={
            !value.title.trim() ||
            !value.employer.trim() ||
            !value.startDate ||
            (!value.current && !value.endDate) ||
            (!value.current && value.endDate < value.startDate)
          }
        >
          {editing ? "Save changes" : "Save role"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
