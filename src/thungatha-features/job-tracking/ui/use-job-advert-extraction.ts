"use client";

import { useState } from "react";
import { requestJobExtraction } from "./request-job-extraction";

export function useJobAdvertExtraction(onExtracted: (job: Awaited<ReturnType<typeof requestJobExtraction>>) => void) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function extract() {
    setLoading(true);
    setError("");
    try {
      onExtracted(await requestJobExtraction(url));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Extraction failed.");
    } finally {
      setLoading(false);
    }
  }

  return { url, setUrl, error, loading, extract };
}
