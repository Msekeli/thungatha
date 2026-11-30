"use client";

import { Button } from "@/components/ui/button";

export function ProfileCvExtractionError({
  error,
  warnings,
  onRetry,
}: {
  error: string;
  warnings: string[];
  onRetry: () => void;
}) {
    return (
      <div className="mt-3 rounded-lg border border-warn/40 p-3">
        <p role="alert" className="text-sm text-warn">
          {error}
        </p>
        {warnings.map((warning) => (
          <p key={warning} className="mt-2 text-xs text-fg-muted">
            {warning}
          </p>
        ))}
        <Button
          className="mt-3"
          type="button"
          onClick={onRetry}
            setBusy(true);
            setError("");
            setWarnings([]);
            void extract();
          }}
        >
          Retry extraction
        </Button>
      </div>
}
