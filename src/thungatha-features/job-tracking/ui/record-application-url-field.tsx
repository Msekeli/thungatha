"use client";

import { useState } from "react";
import { Link2, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requestJobExtraction } from "./request-job-extraction";
import type { RecordApplicationUrlFieldProps } from "./record-application-form";

export function RecordApplicationUrlField({
  onExtracted,
  onManual,
}: RecordApplicationUrlFieldProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function extract() {
    setLoading(true);
    setError("");
    try {
      onExtracted(await requestJobExtraction(url));
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Extraction failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium" htmlFor="job-advert-url">
        Paste the job advert link
      </label>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Link2
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="job-advert-url"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (url.trim() && !loading) void extract();
              }
            }}
            placeholder="https://..."
            className="pl-9"
          />
        </div>
        <Button
          type="button"
          disabled={!url.trim() || loading}
          onClick={() => void extract()}
        >
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <Sparkles />
          )}
          {loading ? "Reading…" : "Extract"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={onManual}
        className="text-xs text-muted-foreground underline underline-offset-4"
      >
        Enter details manually
      </button>
    </div>
  );
}
