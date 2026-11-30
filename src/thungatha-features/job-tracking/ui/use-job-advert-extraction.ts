"use client";

import { useState } from "react";
import { requestJobExtraction } from "./request-job-extraction";
import type { ExtractedJob } from "./record-application-form";

export function useJobAdvertExtraction(onExtract: (job: ExtractedJob) => void) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function extract() {
    setLoading(true);
    setError("");
    try {
      onExtract(await requestJobExtraction(url));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Extraction failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return { url, setUrl, error, loading, extract };
}
