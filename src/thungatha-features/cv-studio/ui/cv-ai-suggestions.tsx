"use client";

import type { CvSuggestion } from "../server/cv-studio-schema";
import { CvAiSuggestionContent } from "./cv-ai-suggestion-content";
import { CvAiSuggestionHeader } from "./cv-ai-suggestion-header";
import { CvAiSuggestionFooter } from "./cv-ai-suggestion-footer";

export function CvAiSuggestions({
  open,
  onOpenChange,
  suggestions,
  hasCompletedReview,
  generating,
  generationError,
  disabled,
  onAccept,
  onReject,
  onRegenerate,
  onDiscard,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  suggestions: CvSuggestion[];
  hasCompletedReview: boolean;
  generating: boolean;
  generationError: string | null;
  disabled: boolean;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onRegenerate: () => void;
  onDiscard: () => void;
}) {
  const pending = suggestions.find((item) => item.decision === "pending");
  const rejected = [...suggestions]
    .reverse()
    .find((item) => item.decision === "rejected");
  const proposal =
    pending ??
    rejected ??
    [...suggestions].reverse().find((item) => item.decision === "accepted");

  if (!open && !generating) return null;

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2" aria-live="polite">
      <CvAiSuggestionHeader
        generating={generating}
        proposal={proposal}
        pending={pending}
        disabled={disabled}
        onAccept={onAccept}
        onReject={onReject}
        onOpenChange={onOpenChange}
      />
      <CvAiSuggestionContent
        proposal={proposal}
        generating={generating}
        hasCompletedReview={hasCompletedReview}
      />
      <CvAiSuggestionFooter
        disabled={disabled}
        generating={generating}
        generationError={generationError}
        pending={Boolean(pending)}
        rejected={Boolean(rejected)}
        hasCompletedReview={hasCompletedReview}
        onClose={() => {
          onDiscard();
          onOpenChange(false);
        }}
        onRegenerate={onRegenerate}
      />
    </section>
  );
}
