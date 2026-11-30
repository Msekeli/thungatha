import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ApplicationRecord } from "../types/application";

type Props = {
  application: ApplicationRecord;
  onChange: (action: string, date: string) => void;
};

export function ApplicationNextAction({ application, onChange }: Props) {
  return (
    <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <div>
        <h3 className="text-sm font-semibold">Next action</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Record what you plan to do and when. No message or reminder is sent.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">Action
          <Input value={application.nextAction ?? ""} onChange={(event) => onChange(event.target.value, application.nextActionDate ?? "")} placeholder="e.g. Follow up with recruiter" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Due date
          <Input type="date" value={application.nextActionDate ?? ""} onChange={(event) => onChange(application.nextAction ?? "", event.target.value)} />
        </label>
      </div>
      {(application.nextAction || application.nextActionDate) && <div className="flex justify-end">
        <Button type="button" size="sm" variant="outline" onClick={() => onChange("", "")}>Clear next action</Button>
      </div>}
    </section>
  );
}
