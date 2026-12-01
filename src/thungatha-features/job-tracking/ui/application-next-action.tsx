"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ApplicationRecord } from "../types/application";

type Props = {
  application: ApplicationRecord;
  onSave: (action: string, date: string) => void;
};

export function ApplicationNextAction({ application, onSave }: Props) {
  const [action, setAction] = useState(application.nextAction ?? "");
  const [date, setDate] = useState(application.nextActionDate ?? "");
  const changed = action !== (application.nextAction ?? "") || date !== (application.nextActionDate ?? "");
  return (
    <section className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
      <div>
        <h3 className="text-sm font-semibold">Next action</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Record what you plan to do and when. No message or reminder is sent.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">Action
          <Input value={action} onChange={(event) => setAction(event.target.value)}
            maxLength={500} placeholder="e.g. Follow up with recruiter" />
        </label>
        <label className="space-y-1.5 text-sm font-medium">Due date
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </div>
      <div className="flex justify-end gap-2">
        {(action || date) && <Button type="button" size="sm" className="min-h-11 sm:min-h-8" variant="ghost"
          onClick={() => { setAction(""); setDate(""); onSave("", ""); }}>Clear</Button>}
        <Button type="button" size="sm" className="min-h-11 sm:min-h-8" variant="outline" disabled={!changed}
          onClick={() => onSave(action, date)}>Save next action</Button>
      </div>
    </section>
  );
}
