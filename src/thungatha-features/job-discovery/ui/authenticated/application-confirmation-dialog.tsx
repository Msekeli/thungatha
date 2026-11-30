"use client";

import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  anchorEl: HTMLElement | null;
  busy: boolean;
  jobTitle: string;
  employer: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function ApplicationConfirmationDialog({
  open,
  busy,
  jobTitle,
  employer,
  onClose,
  onConfirm,
}: Props) {
  if (!open) return null;

  return (
    <Modal
      title="Application status"
      description="Confirm whether you submitted your application."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <BriefcaseBusiness size={18} aria-hidden="true" />
          Did you apply?
        </div>
        <p className="leading-relaxed text-muted-foreground">
          You opened the application page for <strong>{jobTitle}</strong> at{" "}
          <strong>{employer}</strong>. Have you submitted your application?
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            Not yet
          </Button>
          <Button variant="primary" disabled={busy} onClick={onConfirm}>
            {busy ? "Saving…" : "Yes, I applied"}
          </Button>
        </div>
        <aside className="rounded-lg bg-muted p-3 text-sm leading-relaxed text-muted-foreground">
          Confirming creates a Submitted record in{" "}
          <Link className="text-accent underline" href="/job-tracking">
            Job Tracking
          </Link>
          , including a saved copy of the job description so you can refer to it
          if the listing is removed. The description is cleared if you later
          mark the application Rejected or Withdrawn.
        </aside>
      </div>
    </Modal>
  );
}
