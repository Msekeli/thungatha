"use client";

import { Button } from "@/components/ui/button";
import type { CvSuggestion } from "../server/cv-studio-schema";

export function CvAiSuggestionHeader({
  generating,
  proposal,
  pending,
  disabled,
  onAccept,
  onReject,
  onOpenChange,
}: {
  generating: boolean;
  proposal: CvSuggestion | undefined;
  pending: CvSuggestion | undefined;
  disabled: boolean;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <h4 className="text-sm font-semibold text-fg">AI suggested update</h4>
        <span className="text-xs font-medium text-fg-muted">
          {generating ? "Updating…" : proposal ? "Ready to review" : "No change suggested"}
        </span>
      </div>
      {pending && (
        <div className="flex shrink-0 gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled || generating}
            onClick={() => {
              onReject(pending.id);
              onOpenChange(false);
            }}
          >
            Reject
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={disabled || generating}
            onClick={() => {
              onAccept(pending.id);
              onOpenChange(false);
            }}
          >
            Accept and apply
          </Button>
        </div>
      )}
    </div>
  );
}
