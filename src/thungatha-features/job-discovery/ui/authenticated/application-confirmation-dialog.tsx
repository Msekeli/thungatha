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
      title="Did you apply?"
      description="Update your application status."
      variant="compact"
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex min-w-0 items-start gap-3 rounded-lg bg-muted/60 p-3">
          <BriefcaseBusiness
            className="mt-0.5 shrink-0 text-muted-foreground"
            size={18}
            aria-hidden="true"
          />
          <div className="min-w-0 text-sm">
            <p className="break-words font-semibold text-foreground">{jobTitle}</p>
            <p className="mt-0.5 break-words text-muted-foreground">{employer}</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Have you submitted your application for this role?
        </p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            className="w-full sm:w-auto"
            variant="secondary"
            disabled={busy}
            onClick={onClose}
          >
            Not yet
          </Button>
          <Button
            className="w-full sm:w-auto"
            variant="primary"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? "Saving…" : "Yes, I applied"}
          </Button>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Confirming saves the job description to{" "}
          <Link className="text-accent underline underline-offset-2" href="/job-tracking">
            Job Tracking
          </Link>
          . It is cleared if you mark the application Rejected or Withdrawn.
        </p>
      </div>
    </Modal>
  );
}
