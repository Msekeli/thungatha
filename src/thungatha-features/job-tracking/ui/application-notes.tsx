"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ApplicationRecord } from "../types/application";

type Props = { application: ApplicationRecord; onSave: (notes: string) => void };

export function ApplicationNotes({ application, onSave }: Props) {
  const [notes, setNotes] = useState(application.notes);
  return (
    <section className="space-y-2" aria-labelledby="application-notes-heading">
      <h3 id="application-notes-heading" className="text-sm font-semibold">Notes</h3>
      <Textarea value={notes} onChange={(event) => setNotes(event.target.value)}
        maxLength={10000} placeholder="Add notes about this application..." />
      <div className="flex justify-end">
        <Button type="button" size="sm" className="min-h-11 sm:min-h-8" variant="outline"
          disabled={notes === application.notes} onClick={() => onSave(notes)}>Save notes</Button>
      </div>
    </section>
  );
}
